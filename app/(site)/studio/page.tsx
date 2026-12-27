"use client";
// مساحة التنسيق: الدولاب جنب الطقم. اضغط على قطعة تنزل في الطقم.
import { useEffect, useState } from "react";
import Board, { toPiece } from "@/components/Board";
import DemoButton from "@/components/DemoButton";
import { getJson, sendJson } from "@/lib/client";
import { OCCASIONS } from "@/lib/occasions";
import type { Category, Item } from "@/lib/types";
import { SECTIONS } from "@/lib/wardrobe";

type Picks = Partial<Record<Category, Item>>;
const ORDER: Category[] = ["outer", "top", "dress", "bottom", "shoes", "accessory"];

export default function Studio() {
  const [mine, setMine] = useState<Item[] | null>(null); const [shop, setShop] = useState<Item[]>([]);
  const [picks, setPicks] = useState<Picks>({}); const [occ, setOcc] = useState("wedding"); const [note, setNote] = useState("");

  async function fill(id: string) {
    setOcc(id); setNote("");
    const r = await sendJson("/api/style", { occasion: id }), o = r.outfits?.[0];
    if (!o) return setNote(r.error ?? r.message ?? "");
    setPicks(Object.fromEntries(o.items.map((i: Item) => [i.category, i])));
    // قطع المحلات اللي دخلت في الأطقم بتتعلق جنب قطع الدولاب
    setShop([...new Map<string, Item>(r.outfits.flatMap((x: { items: Item[] }) => x.items).filter((i: Item) => i.shop).map((i: Item) => [i.id, i])).values()]);
  }
  useEffect(() => { getJson("/api/items?source=wardrobe").then((r) => { setMine(r.items ?? []); if (r.error) setNote(r.error); if (r.items?.length) fill("wedding"); }); }, []);

  function pick(it: Item) {
    setNote("");
    setPicks((p) => {
      const n = { ...p };
      if (p[it.category]?.id === it.id) { delete n[it.category]; return n; }
      n[it.category] = it;
      if (it.category === "dress") { delete n.top; delete n.bottom; }
      if (it.category === "top" || it.category === "bottom") delete n.dress;
      return n;
    });
  }
  if (!mine) return <div className="wrap"><p className="muted" role="status">بنفتح دولابك...</p></div>;
  if (!mine.length) return (
    <div className="wrap emptyStudio"><h1>جرّب التنسيق</h1><p>هنا دولابك بيبقى جنب الطقم، وتركّب القطع بنفسك. محتاجين قطع الأول.</p>{note && <p className="error" role="alert">{note}</p>}<div className="ctas"><a className="btn auto" href="/start">ابدأ بدولابك</a><DemoButton /></div></div>
  );
  const chosen = ORDER.flatMap((c) => picks[c] ?? []), total = chosen.reduce((s, i) => s + (i.shop?.price ?? 0), 0);
  const full = !!picks.shoes && (!!picks.dress || (!!picks.top && !!picks.bottom));
  const save = async () => setNote((await sendJson("/api/outfits", { action: "save", occasion: occ, itemIds: chosen.map((i) => i.id) })).error ?? "اتحفظ في ستايلي.");
  return (
    <div className="wrap studio">
      <section>
        <h1>دولابي</h1><p className="muted">اضغط على أي قطعة تنزل في الطقم.</p>
        {SECTIONS.map((s) => {
          const items = [...shop, ...mine].filter((i) => i.category === s.category);
          return items.length > 0 && (
            <div key={s.category} className="pickRow"><h2>{s.title}</h2>
              <ul>{items.map((i) => <li key={i.id}><button aria-pressed={picks[s.category]?.id === i.id} aria-label={i.shop ? `${i.name}، من محل` : i.name} onClick={() => pick(i)}><img src={`/api/img/${i.image}`} alt="" />{i.shop && <span className="price">{i.shop.price}</span>}</button></li>)}</ul>
            </div>
          );
        })}
      </section>
      <section className="stick">
        <div className="chips">{OCCASIONS.map((o) => <button key={o.id} className={`chip ${occ === o.id ? "on" : ""}`} aria-pressed={occ === o.id} onClick={() => fill(o.id)}>{o.name}</button>)}</div>
        <Board pieces={chosen.map(toPiece)} label={chosen.length ? undefined : "الطقم لسه فاضي"} />
        <div className="row studioEnd"><div><b>من المحلات: {total ? `${total} جنيه` : "ولا حاجة"}</b><div className="muted">والباقي من دولابك</div></div><button className="btn auto" disabled={!full} onClick={save}>احفظ الطقم</button></div>
        <p className="muted">محتار في لون؟ <a href="/alwan">شوف إيه اللي يليق معاه</a>، أو اقرأ <a href="/blog/tansiq-alwan-almalabis">إزاي توزع الألوان في الطقم</a>.</p>
        <p className="muted" role="status">{note || (full ? "" : "الطقم محتاج قطعة فوق وقطعة تحت أو فستان، وجزمة.")}</p>
      </section>
    </div>
  );
}
