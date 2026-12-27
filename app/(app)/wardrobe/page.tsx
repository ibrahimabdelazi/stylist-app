"use client";
import { useEffect, useState } from "react";
import Closet from "@/components/Closet";
import Icon from "@/components/Icon";
import ItemEditor from "@/components/ItemEditor";
import MultiScan from "@/components/MultiScan";
import { getJson } from "@/lib/client";
import { pieceCount } from "@/lib/wardrobe";
import type { Item } from "@/lib/types";

export default function Wardrobe() {
  const [items, setItems] = useState<Array<Item & { idle: boolean }> | null>(null); const [err, setErr] = useState("");
  const [adding, setAdding] = useState(false); const [demo, setDemo] = useState(false);
  const load = () => getJson("/api/items?source=wardrobe").then((r) => { if (r.items) { setItems(r.items); setDemo(r.demo); } setErr(r.error ?? ""); });
  useEffect(() => { setAdding(new URLSearchParams(location.search).has("add")); load(); }, []);
  const saved = () => { setAdding(true); load(); }; // الفورم يفضل مفتوح للقطعة اللي بعدها
  const empty = items?.length === 0;
  return (
    <div className="wide">
      <div className="row pageHead">
        <div><h1>دولابي</h1>{!!items?.length && <span className="muted">{pieceCount(items.length)}</span>}</div>
        {!!items?.length && !demo && <button className={`round main ${adding ? "open" : ""}`} aria-expanded={adding} aria-label={adding ? "اقفل الإضافة" : "ضيف قطع"} onClick={() => setAdding(!adding)}><Icon name={adding ? "x" : "plus"} /></button>}
      </div>
      {err && <p className="error" role="alert">{err}</p>}
      {!items && !err && <p className="muted" role="status">بنفتح دولابك...</p>}
      {demo && <p className="muted">ده دولاب تجريبي بيشوفه كل الناس، فالإضافة فيه مقفولة. <a href="/start">اعمل دولابك إنت</a></p>}
      {empty && !demo && <p>دولابك لسه فاضي. ابدأ بـ 5 أو 6 قطع بتلبسهم كتير، وهنعلقهم هنا. ولو مش عايز تصوّر دلوقتي، <a href="/start">علّم على اللي عندك</a>.</p>}
      {items && !demo && (adding || empty) && <div className="adders"><MultiScan onSaved={saved} /><ItemEditor onSaved={saved} /></div>}
      {!!items?.length && <Closet items={items} />}
      {(items?.length ?? 0) >= 3 && <a className="btn" style={{ marginTop: 20 }} href="/style">نسّقلي طقم</a>}
    </div>
  );
}
