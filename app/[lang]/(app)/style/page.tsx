"use client";
import { A, useCountry, useLang } from "@/components/Lang";
import { useEffect, useState } from "react";
import AskFriends from "@/components/AskFriends";
import Board, { toPiece } from "@/components/Board";
import SendToFriend from "@/components/SendToFriend";
import Icon from "@/components/Icon";
import Taste from "@/components/Taste";
import TopBar from "@/components/TopBar";
import { artUrl, type ArtId } from "@/lib/art";
import { getJson, sendJson } from "@/lib/client";
import { money, wearsRobe } from "@/lib/countries";
import { comma } from "@/lib/i18n";
import { isOccasion, occasionsFor } from "@/lib/occasions";
import type { Item } from "@/lib/types";

type ShownItem = Item & { shopName?: string };
interface Shown { itemIds: string[]; reason: string; items: ShownItem[]; saved: boolean; liked: boolean | null }
interface Res { outfits: Shown[]; title: string; message?: string; usedAI: boolean; note?: string; error?: string }

const PICTURE: Record<string, ArtId> = { wedding: "blazer-navy", engagement: "dress-nile", work: "shirt-sky", condolence: "shirt-navy", friday: "chino-beige", outing: "denim-jacket", university: "sweat-gray", nikah: "blouse-rose", interview: "blazer-gray", eid: "shirt-white", date: "dress-burg", visit: "polo-olive" };

export default function Style() {
  const { t, lang, to } = useLang(), country = useCountry() ?? "EG", OCCASIONS = occasionsFor({ lang, country });
  const [occ, setOcc] = useState("wedding"); const [detail, setDetail] = useState(0);
  const [piece, setPiece] = useState<Item | null>(null); // "نسّقلي طقم عليه"
  const [res, setRes] = useState<Res | null>(null); const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState(0); const [swapping, setSwapping] = useState(""); const [hint, setHint] = useState("");

  async function go(occasion = occ, d = detail) {
    setBusy(true); setTab(0); setHint("");
    setRes(await sendJson("/api/style", { occasion, detail: d, with: piece?.id })); setBusy(false);
    if (!location.hash) scrollTo(0, 0);
  }
  useEffect(() => {
    const q = new URLSearchParams(location.search), asked = q.get("occasion"), withId = q.get("with");
    if (withId) getJson(`/api/items/${withId}`).then((r) => r.item && setPiece(r.item));
    if (isOccasion(asked)) { setOcc(asked); go(asked, 0); }
  }, []);

  const patch = (at: number, p: Partial<Shown>) => setRes((r) => r && { ...r, outfits: r.outfits.map((o, i) => (i === at ? { ...o, ...p } : o)) });

  async function swap(id: string) {
    const at = tab, outfit = res!.outfits[at], old = outfit.items.find((i) => i.id === id)!;
    setSwapping(id);
    const r = await sendJson("/api/style/swap", { occasion: occ, detail, itemIds: outfit.itemIds, pieceId: id });
    setSwapping("");
    if (r.error) return setHint(r.error);
    if (r.total < 2) return setHint(t(`لا يوجد بديل مناسب لـ"${old.name}" في هذه المناسبة.`, `There's no good swap for "${old.name}" for this occasion.`, `مفيش بديل مناسب لـ"${old.name}" في المناسبة دي.`));
    const items = outfit.items.map((it) => (it.id === id ? (r.item as ShownItem) : it));
    patch(at, { items, itemIds: items.map((it) => it.id), reason: r.reason, saved: false, liked: null });
    setHint(t(`غيّرناها إلى "${r.item.name}". اضغط مرة أخرى لترى غيرها.`, `Swapped for "${r.item.name}". Tap again for another.`, `غيّرناها لـ"${r.item.name}". دوس تاني عشان تشوف غيرها.`));
  }
  async function save() {
    const at = tab, o = res!.outfits[at], r = await sendJson("/api/outfits", { action: o.saved ? "remove" : "save", occasion: occ, itemIds: o.itemIds });
    if (r.error) return setHint(r.error);
    patch(at, { saved: r.saved }); setHint(r.saved ? t("حفظناه في صفحة ستايلي.", "Saved to My style.") : t("حذفناه من المحفوظ.", "Removed from saved.", "شيلناه من المحفوظ."));
  }
  async function wear() {
    const r = await sendJson("/api/outfits", { action: "wear", itemIds: res!.outfits[tab].itemIds });
    setHint(r.error ?? t("سجّلنا أنك لبسته اليوم.", "Noted, you're wearing it today.", "سجّلنا إنك لبسته النهارده."));
  }

  const picked = OCCASIONS.find((o) => o.id === occ) ?? OCCASIONS[0];
  if (!res) return (
    <>
      <h1>{piece ? t(`لأي مناسبة ستلبس "${piece.name}"؟`, `Where will you wear "${piece.name}"?`, `هتلبس "${piece.name}" فين؟`) : t("ما المناسبة؟", "Where are you going?", "رايح فين؟")}</h1>
      <div className="occasions">
        {OCCASIONS.map((o) => (
          <button key={o.id} aria-pressed={occ === o.id} disabled={busy} onClick={() => { setOcc(o.id); setDetail(0); }}>
            <span>{o.name}</span><img src={artUrl(o.id === "eid" && wearsRobe(country) ? "thobe-white" : PICTURE[o.id])} alt="" />
          </button>
        ))}
      </div>
      <div className="card">
        <b>{picked.question}</b>
        <div className="segments">{picked.details.map((d, i) => <button key={d.name} aria-pressed={detail === i} disabled={busy} onClick={() => setDetail(i)}>{d.name}</button>)}</div>
      </div>
      <button className="btn" disabled={busy} onClick={() => go()}>{busy ? t("نجهز الأطقم...", "Putting outfits together...", "بنجهز الأطقم...") : t("اعرض الأطقم", "Show me outfits", "وريني الأطقم")}</button>
    </>
  );

  const outfits = res.outfits ?? [], o = outfits[tab], fromShops = o?.items.filter((it) => it.shop) ?? [];
  return (
    <>
      <TopBar title={res.title ?? t("نسّق لي", "Style me", "نسّقلي")} onBack={() => { setRes(null); history.replaceState(null, "", to("/style")); }}>
        {o && <button className={`round ${o.saved ? "on" : ""}`} aria-pressed={o.saved} aria-label={t("احفظ الطقم", "Save outfit")} onClick={save}><Icon name="heart" fill={o.saved ? "currentColor" : "none"} /></button>}
      </TopBar>
      {res.error && <p className="error" role="alert">{res.error}</p>}
      {res.message && <div className="card"><p style={{ marginTop: 0 }}>{res.message}</p><A className="btn" href="/wardrobe?add=1">{t("أضف قطعًا", "Add pieces", "ضيف قطع")}</A></div>}
      {o && (
        <>
          {outfits.length > 1 && <div className="segments">{outfits.map((_, i) => <button key={i} aria-pressed={tab === i} disabled={!!swapping} onClick={() => { setTab(i); setHint(""); }}>{t("طقم", "Outfit")} {i + 1}</button>)}</div>}
          <Board pieces={o.items.map(toPiece)} prices onPick={(p) => swap(p.id)} busy={swapping} />
          <p className="muted swapHint" role="status">{hint || t("اضغط على أي قطعة لتغييرها وحدها.", "Tap any piece to swap just that one.", "دوس على أي قطعة عشان تغيّرها لوحدها.")}</p>
          <div className="row">
            <button className="btn" onClick={wear}>{t("اخترت هذا", "I'll wear it", "هلبسه")}</button>
            {outfits.length > 1 && <button className="btn secondary" disabled={!!swapping} onClick={() => { setTab((tab + 1) % outfits.length); setHint(""); }}>{t("طقم آخر", "Next outfit", "طقم تاني")}</button>}
          </div>
          <p>{o.reason}</p>
          <Taste key={o.itemIds.join()} items={o.items} occasion={occ} liked={o.liked ?? null} onChange={(liked) => patch(tab, { liked })} />
          <p className="muted">{comma(lang, o.items.map((it) => it.name))}.</p>
          {fromShops.length > 0 && (
            <div className="card list">
              <h2>{t("ينقصك من المحلات", "What you're missing, from shops", "ناقصك من المحلات")}</h2>
              {fromShops.map((it) => (
                <A className="line" key={it.id} href={`/store/${it.id}`}>
                  <img src={`/api/img/${it.image}`} alt="" /><span>{it.name}<small>{it.shopName}</small></span><b>{money(it.shop!.price, it.shop!.currency!, lang)}</b><Icon name="next" size={18} />
                </A>
              ))}
            </div>
          )}
        </>
      )}
      {o && <SendToFriend occasion={occ} outfit={o.itemIds} all={outfits.map((x) => x.itemIds)} />}
      <div id="friends"><AskFriends key={outfits.map((x) => x.itemIds.join()).join("|") || "none"} occasion={occ} outfits={outfits.map((x) => x.itemIds)} /></div>
      {o && res.note && <p className="muted">{res.note}</p>}
      {o && res.usedAI && <p className="muted">{t("اختارها ستايليستي بالذكاء الاصطناعي.", "Picked by Stylisti using AI.", "ستايليستي اختارها بالذكاء الاصطناعي.")}</p>}
    </>
  );
}
