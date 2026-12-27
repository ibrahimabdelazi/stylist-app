"use client";
import { useEffect, useState } from "react";
import AskFriends from "@/components/AskFriends";
import Board, { toPiece } from "@/components/Board";
import Icon from "@/components/Icon";
import TopBar from "@/components/TopBar";
import { artUrl, type ArtId } from "@/lib/art";
import { getJson, sendJson } from "@/lib/client";
import { OCCASIONS } from "@/lib/occasions";
import type { Item } from "@/lib/types";

type ShownItem = Item & { shopName?: string };
interface Shown { itemIds: string[]; reason: string; items: ShownItem[]; saved: boolean }
interface Res { outfits: Shown[]; title: string; message?: string; usedAI: boolean; error?: string }

const PICTURE: Record<string, ArtId> = { wedding: "blazer-navy", engagement: "dress-nile", work: "shirt-sky", condolence: "shirt-navy", friday: "chino-beige", outing: "denim-jacket", university: "sweat-gray" };

export default function Style() {
  const [occ, setOcc] = useState(OCCASIONS[0].id); const [detail, setDetail] = useState(0);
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
    if (OCCASIONS.some((o) => o.id === asked)) { setOcc(asked!); go(asked!, 0); }
  }, []);

  const patch = (at: number, p: Partial<Shown>) => setRes((r) => r && { ...r, outfits: r.outfits.map((o, i) => (i === at ? { ...o, ...p } : o)) });

  async function swap(id: string) {
    const at = tab, outfit = res!.outfits[at], old = outfit.items.find((i) => i.id === id)!;
    setSwapping(id);
    const r = await sendJson("/api/style/swap", { occasion: occ, detail, itemIds: outfit.itemIds, pieceId: id });
    setSwapping("");
    if (r.error) return setHint(r.error);
    if (r.total < 2) return setHint(`مفيش بديل مناسب لـ"${old.name}" في المناسبة دي.`);
    const items = outfit.items.map((it) => (it.id === id ? (r.item as ShownItem) : it));
    patch(at, { items, itemIds: items.map((it) => it.id), reason: r.reason, saved: false });
    setHint(`غيّرناها لـ"${r.item.name}". اضغط تاني تشوف غيرها.`);
  }
  async function save() {
    const at = tab, o = res!.outfits[at], r = await sendJson("/api/outfits", { action: o.saved ? "remove" : "save", occasion: occ, itemIds: o.itemIds });
    if (r.error) return setHint(r.error);
    patch(at, { saved: r.saved }); setHint(r.saved ? "اتحفظ في ستايلي." : "اتشال من المحفوظ.");
  }
  async function wear() {
    const r = await sendJson("/api/outfits", { action: "wear", itemIds: res!.outfits[tab].itemIds });
    setHint(r.error ?? "تمام، سجلنا إنك لبسته النهارده.");
  }

  const picked = OCCASIONS.find((o) => o.id === occ)!;
  if (!res) return (
    <>
      <h1>{piece ? `رايح فين بـ"${piece.name}"؟` : "رايح فين؟"}</h1>
      <div className="occasions">
        {OCCASIONS.map((o) => (
          <button key={o.id} aria-pressed={occ === o.id} disabled={busy} onClick={() => { setOcc(o.id); setDetail(0); }}>
            <span>{o.name}</span><img src={artUrl(PICTURE[o.id])} alt="" />
          </button>
        ))}
      </div>
      <div className="card">
        <b>{picked.question}</b>
        <div className="segments">{picked.details.map((d, i) => <button key={d.name} aria-pressed={detail === i} disabled={busy} onClick={() => setDetail(i)}>{d.name}</button>)}</div>
      </div>
      <button className="btn" disabled={busy} onClick={() => go()}>{busy ? "بنجهزلك الأطقم..." : "ورّيني الأطقم"}</button>
    </>
  );

  const outfits = res.outfits ?? [], o = outfits[tab], fromShops = o?.items.filter((it) => it.shop) ?? [];
  return (
    <>
      <TopBar title={res.title ?? "نسّقلي"} onBack={() => { setRes(null); history.replaceState(null, "", "/style"); }}>
        {o && <button className={`round ${o.saved ? "on" : ""}`} aria-pressed={o.saved} aria-label="احفظ الطقم" onClick={save}><Icon name="heart" fill={o.saved ? "currentColor" : "none"} /></button>}
      </TopBar>
      {res.error && <p className="error" role="alert">{res.error}</p>}
      {res.message && <div className="card"><p style={{ marginTop: 0 }}>{res.message}</p><a className="btn" href="/wardrobe?add=1">ضيف قطع</a></div>}
      {o && (
        <>
          {outfits.length > 1 && <div className="segments">{outfits.map((_, i) => <button key={i} aria-pressed={tab === i} disabled={!!swapping} onClick={() => { setTab(i); setHint(""); }}>طقم {i + 1}</button>)}</div>}
          <Board pieces={o.items.map(toPiece)} prices onPick={(p) => swap(p.id)} busy={swapping} />
          <p className="muted swapHint" role="status">{hint || "اضغط على أي قطعة تتغير لوحدها."}</p>
          <div className="row">
            <button className="btn" onClick={wear}>هلبسه</button>
            {outfits.length > 1 && <button className="btn secondary" disabled={!!swapping} onClick={() => { setTab((tab + 1) % outfits.length); setHint(""); }}>غيره</button>}
          </div>
          <p>{o.reason}</p>
          <p className="muted">{o.items.map((it) => it.name).join("، ")}.</p>
          {fromShops.length > 0 && (
            <div className="card list">
              <h2>ناقصك من المحلات</h2>
              {fromShops.map((it) => (
                <a className="line" key={it.id} href={`/store/${it.id}`}>
                  <img src={`/api/img/${it.image}`} alt="" /><span>{it.name}<small>{it.shopName}</small></span><b>{it.shop!.price} جنيه</b><Icon name="next" size={18} />
                </a>
              ))}
            </div>
          )}
        </>
      )}
      <div id="friends"><AskFriends key={outfits.map((x) => x.itemIds.join()).join("|") || "none"} occasion={occ} outfits={outfits.map((x) => x.itemIds)} /></div>
      {o && res.usedAI && <p className="muted">اختارها ستايليستي بالذكاء الاصطناعي.</p>}
    </>
  );
}
