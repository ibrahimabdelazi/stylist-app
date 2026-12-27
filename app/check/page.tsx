"use client";
import { useState } from "react";
import ItemEditor, { type Draft } from "@/components/ItemEditor";
import type { Item } from "@/lib/types";
import { outfitCountText, type PurchaseResult } from "@/lib/purchase";

type Res = Omit<PurchaseResult, "alternatives"> & { alternatives: Array<{ item: Item; count: number; shopName?: string }> };
const TITLE = { buy: "اشتريها", maybe: "فكّر شوية", skip: "بلاش" };

export default function Check() {
  const [piece, setPiece] = useState<Draft | null>(null); const [res, setRes] = useState<Res | null>(null);
  const [saved, setSaved] = useState(false); const [err, setErr] = useState("");

  async function check(d: Draft) {
    const r = await fetch("/api/check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) }).then((r) => r.json());
    if (r.error) return r.error as string;
    setPiece(d); setRes(r); setSaved(false); setErr("");
  }
  async function bought() {
    const r = await fetch("/api/items", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...piece, source: "wardrobe" }) }).then((r) => r.json()).catch(() => ({ error: "حصلت مشكلة في الاتصال. جرّب تاني." }));
    if (r.error) return setErr(r.error);
    setSaved(true);
  }

  if (!res || !piece) return (
    <>
      <h1>أشتريها ولا لأ؟</h1>
      <p className="muted">صوّر القطعة في المحل، أو ارفع صورتها من الموبايل. هنقارنها بدولابك ونقولك رأينا.</p>
      <ItemEditor onSubmit={check} pickLabel="اختار صورة القطعة" submitLabel="قولّي رأيك" />
    </>
  );
  return (
    <>
      <h1>{TITLE[res.verdict]}</h1>
      <div className="card">
        <div className="row" style={{ alignItems: "flex-start" }}>
          <img className="thumb" style={{ width: 96, flex: "none" }} src={`/api/img/${piece.image}`} alt={piece.name} />
          <div><b>{piece.name}</b><div>{res.reason}</div></div>
        </div>
      </div>
      {res.similar.length > 0 && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>عندك زيها</h2>
          <Thumbs items={res.similar} />
        </div>
      )}
      {res.verdict !== "skip" && <h2>هتلبسها مع إيه</h2>}
      {res.verdict !== "skip" && res.outfits.map((o) => (
        <div className="card outfitCard" key={o.occasion}>
          <b>{o.occasion}</b>
          <Thumbs items={o.items} />
        </div>
      ))}
      {res.alternatives.length > 0 && <h2>بدائل من المحلات</h2>}
      {res.alternatives.map(({ item, count, shopName }) => (
        <div className="card row" style={{ alignItems: "flex-start" }} key={item.id}>
          <img className="thumb fromShop" style={{ width: 96, flex: "none" }} src={`/api/img/${item.image}`} alt={item.name} />
          <div>
            <b>{item.name}</b> بـ {item.shop!.price} جنيه، من {shopName}.
            <div className="muted">بتدخل في {outfitCountText(count)} من دولابك. المقاسات: {item.shop!.sizes.join("، ")}.</div>
            {item.shop!.address && <div className="muted">العنوان: {item.shop!.address}</div>}
            {item.shop!.link && <a href={item.shop!.link} target="_blank" rel="noopener noreferrer">شوفها أونلاين</a>}
          </div>
        </div>
      ))}
      <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
        {saved ? <p role="status">اتضافت لدولابك.</p> : <button className="btn" onClick={bought}>اشتريتها، ضيفها لدولابي</button>}
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn secondary" onClick={() => setRes(null)}>شوف قطعة تانية</button>
      </div>
    </>
  );
}

function Thumbs({ items }: { items: Item[] }) {
  return (
    <div className="outfit" style={{ marginTop: 8 }}>
      {items.map((it) => <div key={it.id}><img className="thumb" src={`/api/img/${it.image}`} alt="" /><div style={{ fontSize: 12 }}>{it.name}</div></div>)}
    </div>
  );
}
