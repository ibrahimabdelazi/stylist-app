"use client";
// تظبيط أطقم لصاحبك: تختار الأيام والمناسبات، وتغيّر أي قطعة، وتبعتهاله كترشيح
import { A, useCountry, useLang } from "@/components/Lang";
import { use, useEffect, useState } from "react";
import Board from "@/components/Board";
import TopBar from "@/components/TopBar";
import { getJson, sendJson } from "@/lib/client";
import { dayOf, whenText } from "@/lib/days";
import type { ChatView, PieceView } from "@/lib/friends";
import { occasionsFor } from "@/lib/occasions";
import { nextOccasion } from "@/lib/today";

interface Day { day: string; occasion: string; at: number; options: PieceView[][] }

export default function Dress({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params), { t, lang, to } = useLang(), country = useCountry() ?? "EG", w = { lang, country }, url = `/api/friends/${id}`;
  const [c, setC] = useState<ChatView | null>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(""); const [asked, setAsked] = useState(false);
  const [today, setToday] = useState(""); const [picked, setPicked] = useState<Record<string, string>>({}); // اليوم -> المناسبة
  const [days, setDays] = useState<Day[] | null>(null); const [note, setNote] = useState(""); const [hint, setHint] = useState("");
  useEffect(() => {
    getJson(url).then((r) => (r.error ? setErr(r.error) : setC(r)));
    const d = dayOf(new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone);
    setToday(d); setPicked({ [d]: nextOccasion(null, d, country).id });
  }, [id]);
  if (!c || !today) return err ? <><p className="error" role="alert">{err}</p><A className="btn" href="/friends">{t("أصدقائي", "Friends", "أصحابي")}</A></> : <p className="muted" role="status">{t("لحظة...", "One moment...")}</p>;

  const week = Array.from({ length: 7 }, (_, i) => new Date(Date.parse(today) + i * 864e5).toISOString().slice(0, 10));
  const label = (d: string) => { const s = whenText(d, today, w).replace(/^on /, ""); return s.charAt(0).toUpperCase() + s.slice(1); };
  const flip = (d: string) => setPicked((p) => { const { [d]: was, ...rest } = p; return was ? rest : { ...p, [d]: nextOccasion(null, d, country).id }; });
  const chosen = week.filter((d) => picked[d]), occasions = occasionsFor(w), occName = (o: string) => occasions.find((x) => x.id === o)?.name ?? "";

  async function ask() { setBusy("ask"); const r = await sendJson(url, { kind: "ask" }); setBusy(""); if (r.error) setErr(r.error); else setAsked(true); }
  async function build() {
    setBusy("build"); setErr("");
    const r = await sendJson(`${url}/style`, { days: chosen.map((day) => ({ day, occasion: picked[day] })) });
    setBusy("");
    if (r.error) return setErr(r.error);
    setDays(r.days); setHint(""); scrollTo(0, 0);
  }
  const patch = (day: string, f: (d: Day) => Day) => setDays((l) => l && l.map((d) => (d.day === day ? f(d) : d)));
  async function swap(d: Day, piece: string) {
    const at = d.at, outfit = d.options[at];
    setBusy(piece); setErr("");
    const r = await sendJson(`${url}/style`, { occasion: d.occasion, itemIds: outfit.map((p) => p.id), pieceId: piece });
    setBusy("");
    if (r.error) return setErr(r.error);
    if (r.total < 2) return setHint(t("لا يوجد بديل مناسب لهذه القطعة.", "There's no good swap for this piece.", "مفيش بديل مناسب للقطعة دي."));
    setHint(""); patch(d.day, (x) => ({ ...x, options: x.options.map((o, i) => (i === at ? o.map((p) => (p.id === piece ? r.piece : p)) : o)) }));
  }
  const ready = days?.filter((d) => d.options.length) ?? [];
  async function send() {
    setBusy("send"); setErr("");
    const r = await sendJson(url, { kind: "plan", text: note, looks: ready.map((d) => ({ day: d.day, occasion: d.occasion, itemIds: d.options[d.at].map((p) => p.id) })) });
    if (r.error) { setBusy(""); setErr(r.error); } else location.href = to(`/friends/${id}`);
  }

  const title = t(`نسّق لـ${c.name}`, `Style ${c.name}`), error = err && <p className="error" role="alert">{err}</p>;
  if (!c.theirOpen) return (
    <>
      <TopBar title={title} back={`/friends/${id}`} />
      <div className="card">
        <p style={{ marginTop: 0 }}>{t(`لا ترى دولاب ${c.name} بعد. أرسل طلبًا، وبعد الموافقة تستطيع التنسيق منه.`, `${c.name} hasn't let you see their pieces yet. Send a request, and once they agree you can style them from their own clothes.`, `لسه ${c.name} ماسمحش بعرض دولابه عليك. ابعت طلب، ولما يوافق تقدر تنسّق من قطعه.`)}</p>
        <button className="btn" disabled={asked || !!busy} onClick={ask}>{asked ? t("أرسلنا الطلب", "Request sent", "بعتنا الطلب") : t("اطلب الإذن", "Ask permission")}</button>
        {error}
      </div>
    </>
  );
  if (!days) return (
    <>
      <TopBar title={title} back={`/friends/${id}`} />
      <h2 style={{ marginTop: 0 }}>{t("لأي يوم؟", "For which days?", "لأنهي يوم؟")}</h2>
      <div className="chips">
        {week.map((d) => <button key={d} className={`chip ${picked[d] ? "on" : ""}`} aria-pressed={!!picked[d]} onClick={() => flip(d)}>{label(d)}</button>)}
        <button className="chip plain" onClick={() => setPicked(Object.fromEntries(week.map((d) => [d, picked[d] ?? nextOccasion(null, d, country).id])))}>{t("الأسبوع كله", "The whole week")}</button>
      </div>
      {chosen.length > 0 && <div className="card">{chosen.map((d) => <label key={d}>{label(d)}<select value={picked[d]} onChange={(e) => setPicked({ ...picked, [d]: e.target.value })}>{occasions.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>)}</div>}
      {error}
      <button className="btn" disabled={!chosen.length || !!busy} onClick={build}>{busy ? t("نجهز الأطقم...", "Putting outfits together...", "بنجهز الأطقم...") : t("جهّز الأطقم", "Put outfits together")}</button>
    </>
  );
  return (
    <>
      <TopBar title={title} onBack={() => setDays(null)} />
      <p className="muted" role="status">{hint || t("اضغط على أي قطعة لتغييرها وحدها.", "Tap any piece to swap just that one.", "دوس على أي قطعة عشان تغيّرها لوحدها.")}</p>
      {days.map((d) => (
        <section className="card outfitCard" key={d.day}>
          <div className="sectionHead" style={{ marginTop: 0 }}><h2>{label(d.day)}</h2><span className="muted">{occName(d.occasion)}</span></div>
          {d.options.length ? (
            <>
              <Board pieces={d.options[d.at]} prices onPick={(p) => swap(d, p.id)} busy={busy} />
              {d.options[d.at].some((p) => p.shop) && <p className="muted">{t("القطعة التي عليها سعر من المحلات، وليست من دولاب صديقك.", "The piece with a price is from a shop, not from your friend's wardrobe.", "القطعة اللي عليها سعر من المحلات، مش من دولاب صاحبك.")}</p>}
              {d.options.length > 1 && <button className="btn secondary" style={{ marginTop: 12 }} disabled={!!busy} onClick={() => patch(d.day, (x) => ({ ...x, at: (x.at + 1) % x.options.length }))}>{t("طقم آخر", "Another outfit", "طقم تاني")}</button>}
            </>
          ) : <p>{t("القطع لا تكفي لهذه المناسبة، ولن نرسل هذا اليوم.", "There aren't enough pieces for this occasion, so this day won't be sent.", "القطع مش كفاية للمناسبة دي، فاليوم ده مش هيتبعت.")}</p>}
        </section>
      ))}
      <label>{t("كلمة مع الاقتراح (اختياري)", "Add a note (optional)", "اكتب كلمة مع الاقتراح (اختياري)")}<input value={note} maxLength={1000} dir="auto" onChange={(e) => setNote(e.target.value)} /></label>
      {error}
      <div className="footBar"><button className="btn" disabled={!ready.length || !!busy} onClick={send}>{t(`أرسل الاقتراح إلى ${c.name}`, `Send to ${c.name}`, `ابعت الاقتراح لـ${c.name}`)}</button></div>
    </>
  );
}
