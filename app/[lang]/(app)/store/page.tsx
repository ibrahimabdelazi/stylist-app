"use client";
import { A, useLang } from "@/components/Lang";
import { useEffect, useState } from "react";
import Icon, { Star } from "@/components/Icon";
import { getJson, sendJson } from "@/lib/client";
import { outfitCountText } from "@/lib/purchase";
import type { StoreEntry } from "@/lib/store";
import { colorName } from "@/lib/colors";
import { money } from "@/lib/countries";
import { and, comma, lower, type Text } from "@/lib/i18n";
import { SECTIONS } from "@/lib/wardrobe";

type Entry = StoreEntry & { item: StoreEntry["item"] & { shopName?: string }; wished: boolean; mySize: string | null };
const VIEWS: Array<[string, Text, (e: Entry, cheap: number) => boolean]> = [
  ["all", { ar: "لك", en: "For you" }, () => true],
  ["wedding", { ar: "زفاف", en: "Wedding" }, (e) => e.occasions.includes("wedding")],
  ["work", { ar: "عمل", en: "Work" }, (e) => e.occasions.includes("work")],
  ["cheap", { ar: "حتى", en: "Up to" }, (e, cheap) => e.item.shop!.price <= cheap],
  ["size", { ar: "مقاسي", en: "My size" }, (e) => !!e.mySize],
  ["wished", { ar: "المفضلة", en: "Wish list" }, (e) => e.wished],
];

export default function Store() {
  const { t, lang } = useLang(), [cheap, setCheap] = useState({ price: 0, currency: "" });
  const [all, setAll] = useState<Entry[] | null>(null); const [pieces, setPieces] = useState(0); const [err, setErr] = useState("");
  const [view, setView] = useState("all"); const [cat, setCat] = useState(""); const [q, setQ] = useState(""); const [searching, setSearching] = useState(false);
  useEffect(() => {
    if (location.hash === "#wished") setView("wished");
    getJson("/api/store").then((r) => { if (r.error) return setErr(r.error); setAll(r.entries); setPieces(r.pieces); setCheap(r.cheap); });
  }, []);
  async function wish(e: Entry) {
    const r = await sendJson("/api/wishes", { itemId: e.item.id, on: !e.wished });
    if (!r.error) setAll((x) => x!.map((y) => (y.item.id === e.item.id ? { ...y, wished: r.wished } : y)));
  }
  if (err) return <p className="error" role="alert">{err}</p>;
  if (!all) return <p className="muted" role="status">{t("نرتب القطع بحسب دولابك...", "Sorting pieces for your wardrobe...")}</p>;
  const top = all.find((e) => e.unlocks.length), hit = VIEWS.find((v) => v[0] === view)![2];
  const shown = all.filter((e) => hit(e, cheap.price) && (!cat || e.item.category === cat) && (!q.trim() || `${e.item.name} ${e.item.color} ${colorName(e.item.color, lang)} ${e.item.shopName}`.toLowerCase().includes(q.trim().toLowerCase())));
  const browsing = view === "all" && !cat && !q.trim();
  return (
    <div className="wide">
      <div className="topBar"><h1 className="big">{t("تسوّق بحسب دولابك", "Shop for your wardrobe")}</h1><button className="round" aria-label={t("ابحث عن قطعة", "Search")} aria-expanded={searching} onClick={() => { setSearching(!searching); setQ(""); }}><Icon name={searching ? "x" : "search"} /></button></div>
      {searching && <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("مثلًا: بليزر أو كحلي", "e.g. blazer or navy")} aria-label={t("ابحث عن قطعة", "Search")} style={{ marginBottom: 12 }} />}
      {pieces < 3 && <div className="card">{t("أضف قطعًا إلى دولابك لنخبرك أي منتج يناسب ملابسك.", "Add pieces to your wardrobe and we'll tell you which products go with your clothes.")} <A href="/start">{t("ابدأ دون تصوير", "Start without photos")}</A></div>}
      {top && browsing && (
        <A className="need" href={`/store/${top.item.id}`}>
          <div><small><Star size={13} />{t("أكثر ما ينقصك", "What you need most")}</small><b>{top.item.name}</b><p>{t(`تكمل بها أطقم: ${comma(lang, top.unlocks)}.`, `Completes your outfits for: ${and(lang, top.unlocks.map((u) => lower(lang, u)))}.`)} {money(top.item.shop!.price, top.item.shop!.currency!, lang)}</p></div>
          <img src={`/api/img/${top.item.image}`} alt="" />
        </A>
      )}
      <div className="scroller chipsRow">{VIEWS.filter(([id]) => id !== "cheap" || cheap.price > 0).map(([id, name]) => <button key={id} className={`chip ${view === id ? "on" : ""}`} aria-pressed={view === id} onClick={() => setView(id)}>{t(name)}{id === "cheap" && ` ${money(cheap.price, cheap.currency, lang)}`}</button>)}</div>
      <div className="scroller chipsRow">{SECTIONS.filter((s) => all.some((e) => e.item.category === s.category)).map((s) => <button key={s.category} className={`chip plain ${cat === s.category ? "on" : ""}`} aria-pressed={cat === s.category} onClick={() => setCat(cat === s.category ? "" : s.category)}>{t(s.title)}</button>)}</div>
      {!shown.length && <p className="muted">{view === "wished" ? t("لم تحفظ شيئًا بعد. اضغط على القلب بجانب أي قطعة.", "Nothing saved yet. Tap the heart on any piece.") : view === "size" ? t("لا توجد قطع بمقاسك. تأكد أنك حددت مقاسك في صفحة ستايلي.", "Nothing in your size. Check that your size is set in My style.") : !all.length ? t("لا توجد محلات في بلدك بعد.", "There are no shops in your country yet.") : t("لا توجد قطع بهذا الاختيار.", "Nothing matches.")} <button className="link" onClick={() => { setView("all"); setCat(""); setQ(""); }}>{t("عرض الكل", "Show all")}</button></p>}
      <ul className="products">
        {shown.map((e) => (
          <li key={e.item.id}>
            <A href={`/store/${e.item.id}`}>
              <span className="pic"><img src={`/api/img/${e.item.image}`} alt="" loading="lazy" />{e.count > 0 && <span className="tag">{outfitCountText(e.count, lang)}</span>}</span>
              {e.item.name}<b>{money(e.item.shop!.price, e.item.shop!.currency!, lang)}</b><small>{e.item.shopName}</small>
            </A>
            <button className={`round ${e.wished ? "on" : ""}`} aria-pressed={e.wished} aria-label={t(`أضف ${e.item.name} إلى المفضلة`, `Add ${e.item.name} to wish list`)} onClick={() => wish(e)}><Icon name="heart" size={20} fill={e.wished ? "currentColor" : "none"} /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}
