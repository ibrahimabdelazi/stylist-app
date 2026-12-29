"use client";
// مساحة التنسيق: الدولاب جنب الطقم. اضغط على قطعة تنزل في الطقم.
import { A, useCountry, useLang } from "@/components/Lang";
import { useEffect, useState } from "react";
import Board, { toPiece } from "@/components/Board";
import DemoButton from "@/components/DemoButton";
import { getJson, sendJson } from "@/lib/client";
import { money } from "@/lib/countries";
import { occasionsFor } from "@/lib/occasions";
import type { Category, Item } from "@/lib/types";
import { SECTIONS } from "@/lib/wardrobe";

type Picks = Partial<Record<Category, Item>>;
const ORDER: Category[] = ["outer", "top", "dress", "bottom", "shoes", "accessory"];

export default function Studio() {
  const { t, lang } = useLang(), chosenCountry = useCountry(), country = chosenCountry ?? "EG";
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
  useEffect(() => { if (chosenCountry) getJson("/api/items?source=wardrobe").then((r) => { setMine(r.items ?? []); if (r.error) setNote(r.error); if (r.items?.length) fill(occ); }); }, [chosenCountry]);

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
  if (!mine) return <div className="wrap"><p className="muted" role="status">{t("نفتح دولابك...", "Opening your wardrobe...", "بنفتح دولابك...")}</p></div>;
  if (!mine.length) return (
    <div className="wrap emptyStudio"><h1>{t("جرّب التنسيق", "Outfit studio")}</h1><p>{t("هنا ترى دولابك بجانب الطقم، وتركّب القطع بنفسك. أضف بعض القطع أولًا.", "Here your wardrobe sits next to the outfit and you put it together yourself. You need some pieces first.", "هنا هتشوف دولابك جنب الطقم، وتركّب القطع بنفسك. محتاجين شوية قطع الأول.")}</p>{note && <p className="error" role="alert">{note}</p>}<div className="ctas"><A className="btn auto" href="/start">{t("ابدأ بدولابك", "Start your wardrobe")}</A><DemoButton /></div></div>
  );
  const chosen = ORDER.flatMap((c) => picks[c] ?? []), total = chosen.reduce((s, i) => s + (i.shop?.price ?? 0), 0);
  const full = !!picks.shoes && (!!picks.dress || (!!picks.top && !!picks.bottom));
  const save = async () => setNote((await sendJson("/api/outfits", { action: "save", occasion: occ, itemIds: chosen.map((i) => i.id) })).error ?? t("حفظناه في صفحة ستايلي.", "Saved to My style."));
  return (
    <div className="wrap studio">
      <section>
        <h1>{t("دولابي", "My wardrobe")}</h1><p className="muted">{t("اضغط على أي قطعة لإضافتها إلى الطقم.", "Tap a piece to add it to the outfit.", "دوس على أي قطعة عشان تضيفها للطقم.")}</p>
        {SECTIONS.map((s) => {
          const items = [...shop, ...mine].filter((i) => i.category === s.category);
          return items.length > 0 && (
            <div key={s.category} className="pickRow"><h2>{t(s.title)}</h2>
              <ul>{items.map((i) => <li key={i.id}><button aria-pressed={picks[s.category]?.id === i.id} aria-label={i.shop ? t(`${i.name}، من محل`, `${i.name}, from a shop`) : i.name} onClick={() => pick(i)}><img src={`/api/img/${i.image}`} alt="" />{i.shop && <span className="price">{money(i.shop.price, i.shop.currency!, lang)}</span>}</button></li>)}</ul>
            </div>
          );
        })}
      </section>
      <section className="stick">
        <div className="chips">{occasionsFor({ lang, country }).map((o) => <button key={o.id} className={`chip ${occ === o.id ? "on" : ""}`} aria-pressed={occ === o.id} onClick={() => fill(o.id)}>{o.name}</button>)}</div>
        <Board pieces={chosen.map(toPiece)} label={chosen.length ? undefined : t("الطقم فارغ", "The outfit is empty", "الطقم فاضي")} />
        <div className="row studioEnd"><div><b>{t("من المحلات", "From shops")}: {total ? money(total, chosen.find((i) => i.shop)!.shop!.currency!, lang) : t("لا شيء", "nothing", "مفيش")}</b><div className="muted">{t("والباقي من دولابك", "The rest is yours")}</div></div><button className="btn auto" disabled={!full} onClick={save}>{t("احفظ الطقم", "Save outfit")}</button></div>
        <p className="muted">{t("محتار في لون؟", "Unsure about a color?")} <A href="/alwan">{t("اعرف ما يليق معه", "See what goes with it", "اعرف يليق مع إيه")}</A>{t("، أو اقرأ", ", or read", "، أو اقرا")} <A href={t("/blog/tansiq-alwan-almalabis", "/blog/match-clothes-colors")}>{t("كيف توزع الألوان في الطقم", "how to balance colors in an outfit", "إزاي توزع الألوان في الطقم")}</A>.</p>
        <p className="muted" role="status">{note || (full ? "" : t("يحتاج الطقم إلى قطعة علوية وأخرى سفلية، أو قطعة واحدة مثل الفستان والثوب، مع حذاء.", "An outfit needs a top and bottom, or a one-piece, plus shoes.", "الطقم محتاج قطعة فوق وقطعة تحت، أو قطعة واحدة زي الفستان والجلابية، ومعاهم جزمة."))}</p>
      </section>
    </div>
  );
}
