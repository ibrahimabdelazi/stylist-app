"use client";
import { useState } from "react";
import { OCCASIONS } from "@/lib/occasions";
import AskFriends from "@/components/AskFriends";
import FlatLay from "@/components/FlatLay";
import type { Item } from "@/lib/types";

type ShownItem = Item & { shopName?: string };
interface Shown { itemIds: string[]; reason: string; items: ShownItem[] }
interface Res { outfits: Shown[]; message?: string; usedAI: boolean; ms: number; error?: string }

const OFFLINE = { error: "حصلت مشكلة في الاتصال. جرّب تاني." };
const post = (url: string, body: object) =>
  fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json()).catch(() => OFFLINE);

export default function Style() {
  const [occ, setOcc] = useState(""); const [res, setRes] = useState<Res | null>(null); const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState(0); const [swapping, setSwapping] = useState(""); const [hint, setHint] = useState("");

  async function go(id: string) {
    setOcc(id); setBusy(true); setRes(null); setTab(0); setHint("");
    setRes(await post("/api/style", { occasion: id })); setBusy(false);
  }

  async function swap(piece: ShownItem) {
    const at = tab, outfit = res!.outfits[at];
    setSwapping(piece.id);
    const r = await post("/api/style/swap", { occasion: occ, itemIds: outfit.itemIds, pieceId: piece.id });
    setSwapping("");
    if (r.error) return setHint(r.error);
    if (r.total < 2) return setHint(`مفيش بديل مناسب لـ"${piece.name}" في المناسبة دي.`);
    const next: ShownItem = r.item;
    const items = outfit.items.map((it) => (it.id === piece.id ? next : it));
    setRes((x) => x && { ...x, outfits: x.outfits.map((o, i) => (i === at ? { items, itemIds: items.map((it) => it.id), reason: r.reason } : o)) });
    setHint(`غيّرناها لـ"${next.name}". اضغط تاني تشوف غيرها.`);
  }

  const outfits = res?.outfits ?? [], o = outfits[tab];
  const fromShops = o?.items.filter((it) => it.shop) ?? [];
  return (
    <>
      <h1>رايح فين؟</h1>
      <div className="chips">
        {OCCASIONS.map((x) => <button key={x.id} className={`chip ${occ === x.id ? "on" : ""}`} aria-pressed={occ === x.id} onClick={() => go(x.id)} disabled={busy}>{x.name}</button>)}
      </div>
      {busy && <p className="muted" role="status">بنجهزلك الأطقم...</p>}
      {res?.error && <p className="error" role="alert">{res.error}</p>}
      {res?.message && <div className="card"><p>{res.message}</p><a href="/wardrobe">ضيف قطع</a></div>}
      {o && (
        <>
          {outfits.length > 1 && (
            <div className="tabs">
              {outfits.map((_, i) => <button key={i} aria-pressed={tab === i} disabled={!!swapping} onClick={() => { setTab(i); setHint(""); }}>طقم {i + 1}</button>)}
            </div>
          )}
          <FlatLay items={o.items} onSwap={swap} swapping={swapping} />
          <p className="muted" role="status" style={{ textAlign: "center", margin: "8px 0 12px" }}>{hint || "اضغط على أي قطعة تتغير لوحدها."}</p>
          <div className="card">
            <div>{o.reason}</div>
            <div className="muted" style={{ marginTop: 6 }}>{o.items.map((it) => it.name).join("، ")}.</div>
          </div>
          {fromShops.map((it) => (
            <div className="shopTag" key={it.id}>
              <b>ناقصك: {it.name}</b> بـ {it.shop!.price} جنيه، من {it.shopName}. المقاسات: {it.shop!.sizes.join("، ")}.
              {it.shop!.address && <div>العنوان: {it.shop!.address}</div>}
              {it.shop!.link && <div><a href={it.shop!.link} target="_blank" rel="noopener noreferrer">اشتريها أونلاين</a></div>}
            </div>
          ))}
        </>
      )}
      <div style={{ marginTop: 12 }}>
        <AskFriends key={outfits.map((x) => x.itemIds.join()).join("|") || "none"} occasion={occ} outfits={outfits.map((x) => x.itemIds)} />
      </div>
      {o && res && <p className="muted">{res.usedAI ? "اختارها ستايليستي بالذكاء الاصطناعي" : "اختارتها قواعد التنسيق"} في {(res.ms / 1000).toFixed(1)} ثانية.</p>}
    </>
  );
}
