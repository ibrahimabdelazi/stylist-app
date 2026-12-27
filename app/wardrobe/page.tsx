"use client";
import { useEffect, useState } from "react";
import ItemEditor from "@/components/ItemEditor";
import MultiScan from "@/components/MultiScan";
import ItemGrid from "@/components/ItemGrid";
import type { Item } from "@/lib/types";

export default function Wardrobe() {
  const [items, setItems] = useState<Item[]>([]);
  const [gender, setGender] = useState("unisex");
  const load = () => fetch("/api/items?source=wardrobe").then((r) => r.json()).then((r) => setItems(r.items));
  useEffect(() => { load(); fetch("/api/me").then((r) => r.json()).then((r) => setGender(r.gender)); }, []);
  const saveGender = (g: string) => { setGender(g); fetch("/api/me", { method: "POST", body: JSON.stringify({ gender: g }) }); };
  const del = async (id: string) => { await fetch(`/api/items/${id}`, { method: "DELETE" }); load(); };
  return (
    <>
      <h1>دولابي ({items.length} قطعة)</h1>
      <div className="card">
        <label style={{ marginTop: 0 }}>الاقتراحات من المحلات تكون</label>
        <div className="chips">
          {[["men", "رجالي"], ["women", "حريمي"], ["unisex", "الاتنين"]].map(([k, v]) => (
            <button key={k} className={`chip ${gender === k ? "on" : ""}`} onClick={() => saveGender(k)}>{v}</button>
          ))}
        </div>
      </div>
      <MultiScan onSaved={load} />
      <ItemEditor onSaved={load} />
      <p id="delHint" className="muted" style={{ display: "none" }}>اضغط "مسح" تاني عشان تأكد.</p>
      <ItemGrid items={items} onDelete={del} />
      {items.length >= 3 && <a className="btn secondary" style={{ marginTop: 16 }} href="/style">نسّقلي طقم</a>}
    </>
  );
}
