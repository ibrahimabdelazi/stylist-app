"use client";
import { useState } from "react";
import { OCCASIONS } from "@/lib/occasions";
import type { Item } from "@/lib/types";

type ShownItem = Item & { shopName?: string };
interface Res { outfits: Array<{ reason: string; items: ShownItem[] }>; message?: string; usedAI: boolean; ms: number; error?: string }

export default function Style() {
  const [occ, setOcc] = useState(""); const [res, setRes] = useState<Res | null>(null); const [busy, setBusy] = useState(false);
  async function go(id: string) {
    setOcc(id); setBusy(true); setRes(null);
    const r = await fetch("/api/style", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ occasion: id }) }).then((r) => r.json());
    setRes(r); setBusy(false);
  }
  return (
    <>
      <h1>رايح فين؟</h1>
      <div className="chips">
        {OCCASIONS.map((o) => <button key={o.id} className={`chip ${occ === o.id ? "on" : ""}`} onClick={() => go(o.id)} disabled={busy}>{o.name}</button>)}
      </div>
      {busy && <p className="muted">بنجهزلك الأطقم...</p>}
      {res?.error && <p className="error">{res.error}</p>}
      {res?.message && <div className="card"><p>{res.message}</p><a href="/wardrobe">ضيف قطع</a></div>}
      {res?.outfits?.map((o, i) => (
        <div className="card" key={i}>
          <h2 style={{ marginTop: 0 }}>طقم {i + 1}</h2>
          <div className="outfit">
            {o.items.map((it) => (
              <div key={it.id}>
                <img className="thumb" src={`/api/img/${it.image}`} alt={it.name} style={it.source === "shop" ? { outline: "3px solid #e6c229" } : undefined} />
                <div style={{ fontSize: 12 }}>{it.name}</div>
              </div>
            ))}
          </div>
          <p>{o.reason}</p>
          {o.items.filter((it) => it.source === "shop").map((it) => (
            <div className="shopTag" key={it.id}>
              <b>ناقصك: {it.name}</b> بـ {it.shop!.price} جنيه، من {it.shopName}. المقاسات: {it.shop!.sizes.join("، ")}.
              {it.shop!.address && <div>العنوان: {it.shop!.address}</div>}
              {it.shop!.link && <div><a href={it.shop!.link} target="_blank" rel="noopener noreferrer">اشتريها أونلاين</a></div>}
            </div>
          ))}
        </div>
      ))}
      {res && !res.error && !res.message && <p className="muted">{res.usedAI ? "اختارها الستايلست الذكي" : "اختارتها قواعد التنسيق"} في {(res.ms / 1000).toFixed(1)} ثانية.</p>}
    </>
  );
}
