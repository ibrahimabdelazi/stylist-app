"use client";
import { useEffect, useState } from "react";
import ItemEditor from "@/components/ItemEditor";
import ItemGrid from "@/components/ItemGrid";
import type { Item, Shop } from "@/lib/types";

export default function ShopPage() {
  const [shop, setShop] = useState<Shop | null | undefined>(undefined);
  const [items, setItems] = useState<Item[]>([]);
  const [f, setF] = useState({ name: "", phone: "", address: "", link: "" }); const [err, setErr] = useState("");
  const load = () => fetch("/api/items?source=shop").then((r) => r.json()).then((r) => setItems(r.items));
  const loadShop = () => fetch("/api/shop").then((r) => r.json()).then((r) => { setShop(r.shop); if (r.shop) load(); });
  useEffect(() => { loadShop(); }, []);
  async function register(demo = false) {
    setErr("");
    const r = await fetch("/api/shop", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(demo ? { demo: true } : f) }).then((r) => r.json());
    if (r.error) return setErr(r.error);
    loadShop();
  }
  const del = async (id: string) => { await fetch(`/api/items/${id}`, { method: "DELETE" }); load(); };

  if (shop === undefined) return <p className="muted">...</p>;
  if (!shop) return (
    <>
      <h1>سجّل محلك</h1>
      <p className="muted">ضيف منتجاتك وهتظهر للناس اللي ناقصها القطعة دي في طقمها. الاشتراك مجاني لفترة محدودة.</p>
      <div className="card">
        <label>اسم المحل</label><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <label>رقم التليفون (اختياري)</label><input inputMode="tel" dir="ltr" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        <label>العنوان</label><input value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />
        <label>لينك المتجر أونلاين (لو فيه)</label><input dir="ltr" placeholder="https://" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} />
        {err && <p className="error">{err}</p>}
        <button className="btn" style={{ marginTop: 14 }} onClick={() => register()}>سجّل</button>
      </div>
      <button className="btn secondary" onClick={() => register(true)}>جرّب كمحل تجريبي</button>
    </>
  );
  return (
    <>
      <h1>{shop.name}</h1>
      <p className="muted">اشتراكك مجاني لحد {shop.freeUntil}. عندك {items.length} منتج.</p>
      <ItemEditor shop onSaved={load} />
      <p id="delHint" className="muted" style={{ display: "none" }}>اضغط "مسح" تاني عشان تأكد.</p>
      <ItemGrid items={items} onDelete={del} />
    </>
  );
}
