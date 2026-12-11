"use client";
import type { Item } from "@/lib/types";

export default function ItemGrid({ items, onDelete }: { items: Item[]; onDelete: (id: string) => void }) {
  if (!items.length) return <p className="muted">لسه مفيش قطع.</p>;
  return (
    <div className="grid">
      {items.map((it) => (
        <div key={it.id}>
          <img className="thumb" src={`/api/img/${it.image}`} alt={it.name} />
          <div style={{ fontSize: 13 }}>{it.name}</div>
          {it.shop && <div className="muted">{it.shop.price} جنيه</div>}
          <button className="chip" style={{ fontSize: 12, padding: "2px 8px" }} onClick={() => confirmDelete(it, onDelete)}>مسح</button>
        </div>
      ))}
    </div>
  );
}

function confirmDelete(it: Item, onDelete: (id: string) => void) {
  // من غير window.confirm: ضغطتين ورا بعض في نفس الثانيتين
  const key = `del_${it.id}`;
  const t = Number(sessionStorage.getItem(key) || 0);
  if (Date.now() - t < 2000) { sessionStorage.removeItem(key); onDelete(it.id); }
  else { sessionStorage.setItem(key, String(Date.now())); alertOnce(); }
}
function alertOnce() { const el = document.getElementById("delHint"); if (el) el.style.display = "block"; }
