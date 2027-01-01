// اقتراح النهارده والمناسبات الجاية: طقم ثابت طول اليوم، ومختلف عن اللي فات
import { newId, update, type DB, type Profile } from "./db";
import { daysBetween } from "./days";
import type { Ctx } from "./i18n";
import { getOccasion, type Occasion } from "./occasions";
import { buildOutfits, type Memory } from "./outfits";
import { outfitParts, productsOf, wardrobeOf } from "./server";
import { allowed } from "./store";
import { baseKey, rejectedOf, tasteOf } from "./taste";
import { isIdle } from "./today";
import type { Item } from "./types";

/** passed: القطع الأساسية للأطقم اللي داس عليها "اقترح غيره". */
export interface Daily { owner: string; date: string; occasion: string; itemIds: string[]; passed: string[] }
export interface Plan { id: string; owner: string; occasion: string; detail: number; date: string; itemIds: string[]; passed: string[] }
export const MAX_PLANS = 10;
const RECENT = 7, KEEP = 14; // أيام

/** uid صاحب الدولاب. who صاحب الذاكرة: نفسه، أو الجهاز في الدولاب التجريبي المشترك. */
export interface Who { uid: string; who: string; ctx: Ctx; profile: Profile; today: string }

const votesOf = (db: DB, who: string) => db.votes.filter((v) => v.owner === who);
/** ذوق العميل، من غير ذاكرة الأيام. */
export function tasteMemory(db: DB, who: string): Memory {
  const votes = votesOf(db, who);
  return votes.length ? { taste: tasteOf(votes), stale: rejectedOf(votes) } : {};
}

function build(db: DB, w: Who, occ: Occasion, used: Set<string>, seen?: Map<string, number>, limit = 3) {
  const m = tasteMemory(db, w.who), shop = productsOf(db, w.ctx).filter((i) => allowed(i, w.profile));
  const r = buildOutfits(wardrobeOf(db, w.uid), shop, occ, w.profile.gender, limit, { ...m, seen, stale: (p) => used.has(baseKey(p)) || !!m.stale?.(p) });
  const byId = new Map(db.items.map((i) => [i.id, i]));
  return { gaps: r.gaps, looks: r.candidates.map((c) => c.itemIds.map((id) => byId.get(id)!)) };
}

/** اللي اتلبس أو اتقترح في آخر أسبوع، والقطع المنسية بتتقدم. */
function history(db: DB, w: Who) {
  const near = (d: string) => { const n = daysBetween(d, w.today); return n >= 0 && n < RECENT; }, wears = db.wears.filter((x) => x.owner === w.uid);
  const past = [...wears.filter((x) => near(x.date)).map((x) => x.itemIds), ...db.daily.filter((d) => d.owner === w.who && d.date < w.today && near(d.date)).map((d) => d.itemIds)];
  const byId = new Map(db.items.map((i) => [i.id, i])), seen = new Map<string, number>();
  for (const i of wardrobeOf(db, w.uid)) if (isIdle(i, wears, w.today)) seen.set(i.id, -1);
  for (const id of past.flat()) seen.set(id, Math.max(0, seen.get(id) ?? 0) + 1);
  return { seen, used: new Set(past.map((ids) => baseKey(ids.flatMap((id) => byId.get(id) ?? [])))) };
}

/** أول مناسبة الدولاب بيكفيها لوحده. لو مفيش، المناسبة الأصلية والناقص من المحلات. */
function covered(db: DB, w: Who, id: string, used: Set<string>, seen: Map<string, number>) {
  const tries = [...new Set([id, "outing", "visit", "work"])].map((x) => { const occ = getOccasion(x, 0, w.ctx)!; return { occ, ...build(db, w, occ, used, seen) }; });
  return tries.find((t) => t.looks.length && !t.gaps.length) ?? tries[0];
}

/** لو الغيار خلص، بنلف من الأول. */
function nextLook(pick: (passed: Set<string>) => Item[] | undefined, current: string, passed: string[]) {
  const all = [...new Set([...passed, current])], fresh = pick(new Set(all));
  if (fresh && !all.includes(baseKey(fresh))) return { look: fresh, passed: all };
  const again = pick(new Set([current]));
  return again && baseKey(again) !== current ? { look: again, passed: [current] } : null;
}

/** طقم النهارده. swap: "اقترح غيره". same: مفيش غيره. */
export function dailyLook(db: DB, w: Who, occasion: string, swap = false) {
  const { seen, used } = history(db, w), kept = db.daily.find((d) => d.owner === w.who && d.date === w.today), keptParts = kept && outfitParts(db, w.uid, kept.itemIds);
  const save = (d: Daily) => update((x) => { x.daily = [...x.daily.filter((y) => !(y.owner === w.who && (y.date === w.today || daysBetween(y.date, w.today) > KEEP))), d]; });
  if (kept && keptParts) {
    const occ = getOccasion(kept.occasion, 0, w.ctx)!;
    if (!swap) return { occ, look: keptParts, same: false };
    const next = nextLook((passed) => build(db, w, occ, new Set([...used, ...passed]), seen, 8).looks.find((l) => !passed.has(baseKey(l))), baseKey(keptParts), kept.passed);
    if (!next) return { occ, look: keptParts, same: true };
    save({ ...kept, itemIds: next.look.map((i) => i.id), passed: next.passed });
    return { occ, look: next.look, same: false };
  }
  const { occ, looks } = covered(db, w, occasion, used, seen), look = looks[0] ?? null;
  if (look) save({ owner: w.who, date: w.today, occasion: occ.id, itemIds: look.map((i) => i.id), passed: [] });
  return { occ, look, same: false };
}

/** المناسبات الجاية بالترتيب. الطقم اللي قطعة منه اتمسحت بيتعمل من جديد. */
export function plansOf(db: DB, w: Who) {
  const mine = db.plans.filter((p) => p.owner === w.who && p.date >= w.today).sort((a, b) => a.date.localeCompare(b.date));
  const fixed: Plan[] = [], looks = mine.map((plan) => {
    const occ = getOccasion(plan.occasion, plan.detail, w.ctx)!;
    let look = outfitParts(db, w.uid, plan.itemIds);
    if (!look && (look = planLook(db, w, plan, mine) ?? null)) fixed.push({ ...plan, itemIds: look.map((i) => i.id) });
    return { plan, occ, look };
  });
  if (fixed.length) update((x) => { for (const f of fixed) { const p = x.plans.find((y) => y.id === f.id); if (p) p.itemIds = f.itemIds; } });
  return looks;
}

/** أحسن طقم للمناسبة، غير أطقم باقي المناسبات لو الدولاب يسمح. */
function planLook(db: DB, w: Who, plan: Pick<Plan, "id" | "occasion" | "detail">, others: Plan[], passed = new Set<string>()): Item[] | undefined {
  const byId = new Map(db.items.map((i) => [i.id, i])), taken = others.filter((p) => p.id !== plan.id).map((p) => baseKey(p.itemIds.flatMap((id) => byId.get(id) ?? [])));
  const { looks } = build(db, w, getOccasion(plan.occasion, plan.detail, w.ctx)!, new Set([...taken, ...passed]), undefined, 8);
  return looks.find((l) => !passed.has(baseKey(l))) ?? (passed.size ? undefined : looks[0]);
}

export function addPlan(db: DB, w: Who, p: Pick<Plan, "occasion" | "detail" | "date">): "full" | "ok" {
  const mine = db.plans.filter((x) => x.owner === w.who && x.date >= w.today), same = mine.find((x) => x.occasion === p.occasion && x.date === p.date);
  if (!same && mine.length >= MAX_PLANS) return "full";
  const plan: Plan = { ...p, id: same?.id ?? newId("plan"), owner: w.who, itemIds: [], passed: [] };
  plan.itemIds = planLook(db, w, plan, mine)?.map((i) => i.id) ?? [];
  update((x) => { x.plans = [...x.plans.filter((y) => y.id !== plan.id && !(y.owner === w.who && y.date < w.today)), plan]; });
  return "ok";
}

export function swapPlan(db: DB, w: Who, id: string): "gone" | "same" | "ok" {
  const mine = db.plans.filter((x) => x.owner === w.who), plan = mine.find((x) => x.id === id), look = plan && outfitParts(db, w.uid, plan.itemIds);
  if (!plan) return "gone";
  const next = nextLook((passed) => planLook(db, w, plan, mine, passed), look ? baseKey(look) : "", plan.passed);
  if (!next) return "same";
  update((x) => { const p = x.plans.find((y) => y.id === id); if (p) Object.assign(p, { itemIds: next.look.map((i) => i.id), passed: next.passed }); });
  return "ok";
}
export const removePlan = (who: string, id: string) => update((x) => { x.plans = x.plans.filter((p) => !(p.owner === who && p.id === id)); });
