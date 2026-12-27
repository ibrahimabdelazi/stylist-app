"use client";
import { useEffect, useState } from "react";
import Closet from "@/components/Closet";
import ItemEditor from "@/components/ItemEditor";
import MultiScan from "@/components/MultiScan";
import { pieceCount } from "@/lib/wardrobe";
import type { Item } from "@/lib/types";

export default function Wardrobe() {
  const [items, setItems] = useState<Item[] | null>(null); const [err, setErr] = useState("");
  const [adding, setAdding] = useState(false); const [gender, setGender] = useState("unisex");
  const load = () => fetch("/api/items?source=wardrobe").then((r) => r.json()).then((r) => { setItems(r.items); setErr(""); }).catch(() => setErr("معرفناش نفتح الدولاب. جرّب تاني."));
  useEffect(() => { load(); fetch("/api/me").then((r) => r.json()).then((r) => setGender(r.gender)).catch(() => {}); }, []);
  const saveGender = (g: string) => { setGender(g); fetch("/api/me", { method: "POST", body: JSON.stringify({ gender: g }) }); };
  const del = async (id: string) => { await fetch(`/api/items/${id}`, { method: "DELETE" }).catch(() => {}); await load(); };
  const saved = () => { setAdding(true); load(); }; // الفورم يفضل مفتوح للقطعة اللي بعدها
  const empty = items?.length === 0;
  return (
    <>
      <div className="row pageHead">
        <div><h1>دولابي</h1>{!!items?.length && <span className="muted">{pieceCount(items.length)}</span>}</div>
        {!!items?.length && <button className="btn" aria-expanded={adding} onClick={() => setAdding(!adding)}>{adding ? "تمام" : "ضيف قطع"}</button>}
      </div>
      {err && <p className="error" role="alert">{err}</p>}
      {empty && <p>دولابك لسه فاضي. ابدأ بـ 5 أو 6 قطع بتلبسهم كتير، وهنعلقهم هنا.</p>}
      {(adding || empty) && <><MultiScan onSaved={saved} /><ItemEditor onSaved={saved} /></>}
      {!!items?.length && <Closet items={items} onDelete={del} />}
      {(items?.length ?? 0) >= 3 && <a className="btn" style={{ marginTop: 20 }} href="/style">نسّقلي طقم</a>}
      {items && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="muted" style={{ marginBottom: 8 }}>الاقتراحات من المحلات تكون</div>
          <div className="chips">
            {[["men", "رجالي"], ["women", "حريمي"], ["unisex", "الاتنين"]].map(([k, v]) => (
              <button key={k} className={`chip ${gender === k ? "on" : ""}`} aria-pressed={gender === k} onClick={() => saveGender(k)}>{v}</button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
