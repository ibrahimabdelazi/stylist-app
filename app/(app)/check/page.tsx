"use client";
import { useState } from "react";
import ItemEditor, { type Draft } from "@/components/ItemEditor";
import Icon from "@/components/Icon";
import Looks from "@/components/Looks";
import TopBar from "@/components/TopBar";
import type { Item } from "@/lib/types";
import { CANDIDATE_ID, outfitCountText, type PurchaseResult } from "@/lib/purchase";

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
      <TopBar title="أشتريها ولا لأ؟" back="/today" />
      <p className="muted">صوّر القطعة في المحل، أو ارفع صورتها من الموبايل. هنقارنها بدولابك ونقولك رأينا.</p>
      <ItemEditor onSubmit={check} pickLabel="اختار صورة القطعة" submitLabel="قولّي رأيك" />
    </>
  );
  return (
    <>
      <TopBar title="أشتريها ولا لأ؟" onBack={() => setRes(null)} />
      <div className={`verdict ${res.verdict}`}>
        <img src={`/api/img/${piece.image}`} alt={piece.name} />
        <div><h2>{TITLE[res.verdict]}</h2><p>{res.reason}</p></div>
      </div>
      {res.verdict !== "skip" && res.outfits.length > 0 && (
        <>
          <div className="sectionHead"><h2>هتلبسها مع إيه</h2><span className="muted">{outfitCountText(res.count)}</span></div>
          <Looks looks={res.outfits.map((o) => ({ title: o.occasion, items: o.items.map((i) => (i.id === CANDIDATE_ID ? { ...i, image: piece.image } : i)) }))} />
        </>
      )}
      {res.similar.length > 0 && <><h2>عندك زيها</h2><ul className="scroller cards">{res.similar.map((i) => <li key={i.id}><a href={`/wardrobe/${i.id}`}><img className="thumb" src={`/api/img/${i.image}`} alt="" />{i.name}</a></li>)}</ul></>}
      {res.alternatives.length > 0 && <h2>بدائل من المحلات</h2>}
      {res.alternatives.length > 0 && (
        <div className="card list">
          {res.alternatives.map(({ item, count, shopName }) => (
            <a className="line" key={item.id} href={`/store/${item.id}`}>
              <img src={`/api/img/${item.image}`} alt="" /><span>{item.name}<small>بيدخل في {outfitCountText(count)}، من {shopName}</small></span><b>{item.shop!.price} جنيه</b><Icon name="next" size={18} />
            </a>
          ))}
        </div>
      )}
      <div className="stack">
        {saved ? <p role="status">اتضافت لدولابك.</p> : <button className="btn" onClick={bought}>اشتريتها، ضيفها لدولابي</button>}
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn secondary" onClick={() => setRes(null)}>شوف قطعة تانية</button>
      </div>
    </>
  );
}
