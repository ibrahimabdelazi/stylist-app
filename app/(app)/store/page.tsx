"use client";
import { useEffect, useState } from "react";
import Icon, { Star } from "@/components/Icon";
import { getJson, sendJson } from "@/lib/client";
import { outfitCountText } from "@/lib/purchase";
import type { StoreEntry } from "@/lib/store";
import { SECTIONS } from "@/lib/wardrobe";

type Entry = StoreEntry & { item: StoreEntry["item"] & { shopName?: string }; wished: boolean; mySize: string | null };
const CHEAP = 1000;
const VIEWS: Array<[string, string, (e: Entry) => boolean]> = [
  ["all", "ليك", () => true],
  ["wedding", "فرح", (e) => e.occasions.includes("wedding")],
  ["work", "شغل", (e) => e.occasions.includes("work")],
  ["cheap", `أقل من ${CHEAP} جنيه`, (e) => e.item.shop!.price < CHEAP],
  ["size", "مقاسي", (e) => !!e.mySize],
  ["wished", "نفسي فيها", (e) => e.wished],
];

export default function Store() {
  const [all, setAll] = useState<Entry[] | null>(null); const [pieces, setPieces] = useState(0); const [err, setErr] = useState("");
  const [view, setView] = useState("all"); const [cat, setCat] = useState(""); const [q, setQ] = useState(""); const [searching, setSearching] = useState(false);
  useEffect(() => {
    if (location.hash === "#wished") setView("wished");
    getJson("/api/store").then((r) => { if (r.error) return setErr(r.error); setAll(r.entries); setPieces(r.pieces); });
  }, []);
  async function wish(e: Entry) {
    const r = await sendJson("/api/wishes", { itemId: e.item.id, on: !e.wished });
    if (!r.error) setAll((x) => x!.map((y) => (y.item.id === e.item.id ? { ...y, wished: r.wished } : y)));
  }
  if (err) return <p className="error" role="alert">{err}</p>;
  if (!all) return <p className="muted" role="status">بنرتب القطع على قد دولابك...</p>;
  const top = all.find((e) => e.unlocks.length), hit = VIEWS.find((v) => v[0] === view)![2];
  const shown = all.filter((e) => hit(e) && (!cat || e.item.category === cat) && (!q.trim() || `${e.item.name} ${e.item.color} ${e.item.shopName}`.includes(q.trim())));
  const browsing = view === "all" && !cat && !q.trim();
  return (
    <div className="wide">
      <div className="topBar"><h1 className="big">تسوق على قد دولابك</h1><button className="round" aria-label="دوّر على قطعة" aria-expanded={searching} onClick={() => { setSearching(!searching); setQ(""); }}><Icon name={searching ? "x" : "search"} /></button></div>
      {searching && <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="مثلًا: بليزر أو كحلي" aria-label="دوّر على قطعة" style={{ marginBottom: 12 }} />}
      {pieces < 3 && <div className="card">ضيف قطع لدولابك عشان نقولك أنهي منتج هيمشي مع لبسك. <a href="/start">ابدأ من غير تصوير</a></div>}
      {top && browsing && (
        <a className="need" href={`/store/${top.item.id}`}>
          <div><small><Star size={13} />أكتر حاجة ناقصاك</small><b>{top.item.name}</b><p>هتكمّل أطقم {top.unlocks.join(" و")}. بـ {top.item.shop!.price} جنيه.</p></div>
          <img src={`/api/img/${top.item.image}`} alt="" />
        </a>
      )}
      <div className="scroller chipsRow">{VIEWS.map(([id, name]) => <button key={id} className={`chip ${view === id ? "on" : ""}`} aria-pressed={view === id} onClick={() => setView(id)}>{name}</button>)}</div>
      <div className="scroller chipsRow">{SECTIONS.filter((s) => all.some((e) => e.item.category === s.category)).map((s) => <button key={s.category} className={`chip plain ${cat === s.category ? "on" : ""}`} aria-pressed={cat === s.category} onClick={() => setCat(cat === s.category ? "" : s.category)}>{s.title}</button>)}</div>
      {!shown.length && <p className="muted">{view === "wished" ? "لسه محفظتش حاجة. اضغط على القلب جنب أي قطعة." : view === "size" ? "مفيش قطع بمقاسك. اتأكد إنك كاتب مقاسك في ستايلي." : "مفيش قطع بالاختيار ده."} <button className="link" onClick={() => { setView("all"); setCat(""); setQ(""); }}>شوف الكل</button></p>}
      <ul className="products">
        {shown.map((e) => (
          <li key={e.item.id}>
            <a href={`/store/${e.item.id}`}>
              <span className="pic"><img src={`/api/img/${e.item.image}`} alt="" loading="lazy" />{e.count > 0 && <span className="tag">بيدخل في {outfitCountText(e.count)}</span>}</span>
              {e.item.name}<b>{e.item.shop!.price} جنيه</b><small>{e.item.shopName}</small>
            </a>
            <button className={`round ${e.wished ? "on" : ""}`} aria-pressed={e.wished} aria-label={`نفسي في ${e.item.name}`} onClick={() => wish(e)}><Icon name="heart" size={20} fill={e.wished ? "currentColor" : "none"} /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}
