"use client";
// لوحة المحل: الأرقام، واللي ناقص في دواليب العملاء، والمنتجات
import { HAS_SAMPLES } from "@/lib/site";
import { A, useCountry, useLang } from "@/components/Lang";
import { useEffect, useState } from "react";
import Board from "@/components/Board";
import Icon, { Star } from "@/components/Icon";
import ItemEditor from "@/components/ItemEditor";
import PieceFields from "@/components/PieceFields";
import { getJson, sendJson } from "@/lib/client";
import { money, currencyLabel, parseNumber } from "@/lib/countries";
import { fullDay } from "@/lib/days";
import { comma } from "@/lib/i18n";
import { DEMO_SHOP, DEMO_SHOP_CLOSED } from "@/lib/sample";
import { statusOf } from "@/lib/shops";
import type { ShopStats } from "@/lib/stats";
import type { Item, Shop } from "@/lib/types";

interface Data { shop: Shop | null; currency: string; stats: ShopStats; demand: Array<{ name: string; wardrobes: number }>; error?: string }
interface Edit { item: Item; price: string; sizes: string; link: string; address: string }

export default function ShopPage() {
  const { t, lang } = useLang(), country = useCountry() ?? "EG";
  const [d, setD] = useState<Data | null>(null); const [items, setItems] = useState<Item[]>([]);
  const [adding, setAdding] = useState(false); const [edit, setEdit] = useState<Edit | null>(null); const [sure, setSure] = useState(false); const [err, setErr] = useState("");
  const load = async () => { const r = await getJson("/api/shop"); setD(r); if (r.shop) setItems((await getJson("/api/items?source=shop")).items ?? []); };
  useEffect(() => { load(); }, []);
  if (!d) return <p className="muted" role="status">{t("نفتح المحل...", "Opening the shop...", "بنفتح المحل...")}</p>;
  if (d.error) return <p className="error" role="alert">{d.error}</p>;
  if (!d.shop) return (
    <>
      <h1>{t("عندك محل؟", "Have a shop?")}</h1>
      <p>{t("أضف منتجاتك لتظهر للعميل الذي يحتاج إليها في طقمه. الاشتراك مجاني لفترة محدودة.", "Add your products and they appear when a customer is missing that piece. Free for a limited time.", "ضيف منتجاتك وهتظهر للعميل اللي محتاجها في طقمه. الاشتراك مجاني لفترة محدودة.")}</p>
      <div className="stack"><A className="btn" href="/shops#form">{t("سجّل محلك", "Register your shop")}</A>{HAS_SAMPLES && <button className="btn secondary" onClick={async () => { await sendJson("/api/shop", { demo: true }); load(); }}>{t("جرّب المحل التجريبي", "Try the sample shop")}</button>}</div>
    </>
  );
  const { shop, stats, demand, currency } = d, demo = shop.id === DEMO_SHOP, status = statusOf(shop);
  const open = (item: Item) => { setSure(false); setErr(""); setEdit(edit?.item.id === item.id ? null : { item, price: String(item.shop!.price), sizes: comma(lang, item.shop!.sizes), link: item.shop!.link ?? "", address: item.shop!.address ?? "" }); };
  async function save() {
    const { item, ...rest } = edit!;
    if (!(parseNumber(rest.price) > 0)) return setErr(t("اكتب السعر", "Enter the price"));
    const r = await sendJson(`/api/items/${item.id}`, { ...item, ...rest }, "PATCH");
    if (r.error) return setErr(r.error);
    setEdit(null); load();
  }
  async function remove() {
    if (!sure) return setSure(true);
    const r = await sendJson(`/api/items/${edit!.item.id}`, {}, "DELETE");
    if (r.error) return setErr(r.error);
    setEdit(null); load();
  }
  return (
    <>
      <div className="row pageHead"><div><h1>{shop.name}</h1>{status === "approved" && <span className="muted">{t("الاشتراك مجاني حتى", "Free until", "الاشتراك مجاني لحد")} {fullDay(shop.freeUntil, { lang, country })}</span>}</div></div>
      {status === "pending" && <div className="card" role="status"><b>{t("محلك قيد المراجعة", "Your shop is being reviewed", "محلك تحت المراجعة")}</b><p style={{ marginBottom: 0 }}>{t("أضف منتجاتك الآن، وستظهر للعملاء بعد الموافقة. والفترة المجانية تبدأ من يوم الموافقة.", "Add your products now and they'll show to customers once approved. Your free period starts on the day of approval.", "ضيف منتجاتك دلوقتي، وهتظهر للعملاء بعد الموافقة. والفترة المجانية هتبدأ من يوم الموافقة.")}</p></div>}
      {status === "rejected" && <div className="card" role="status"><b>{t("محلك لا يظهر للعملاء الآن", "Your shop isn't shown to customers right now", "محلك مش ظاهر للعملاء دلوقتي")}</b>{shop.note && <p style={{ marginBottom: 0 }}>{t("السبب", "Reason")}: {shop.note}</p>}</div>}
      {demo && <div className="card"><p style={{ margin: 0 }}>{t(DEMO_SHOP_CLOSED)} <A href="/shops#form">{t("سجّل محلك", "Register your shop")}</A></p></div>}
      <dl className="stats">
        <div><dd>{stats.shown}</dd><dt>{t("ظهور في أطقم العملاء", "shown in outfits")}</dt></div>
        <div><dd>{stats.saved}</dd><dt>{t("حفظوا منتجًا", "saved a product", "حفظوا منتج")}</dt></div>
        <div><dd>{stats.opened}</dd><dt>{t("فتحوا مكان الشراء", "opened where to buy", "فتحوا مكان الشرا")}</dt></div>
      </dl>
      <div className="need plain"><div><b><Star size={18} />{t("ما الذي ينقص العملاء؟", "What are customers missing?", "العملاء ناقصهم إيه؟")}</b><p>{demand.length ? comma(lang, demand.map((n) => t(`${n.name} (${n.wardrobes} دولاب)`, `${n.name} (${n.wardrobes} wardrobes)`))) + "." : t("عدد العملاء في بلدك ما زال قليلًا. عندما يزيد سنخبرك بأكثر القطع التي تنقصهم، بدون أي بيانات عنهم.", "There aren't many customers in your country yet. As they grow we'll show the pieces most of them lack, with no personal data.", "لسه عدد العملاء في بلدك قليل. لما يزيد هنقولك أكتر قطع ناقصاهم، من غير أي بيانات عنهم.")}</p></div></div>
      {!demo && <button className="btn" aria-expanded={adding} onClick={() => setAdding(!adding)}><Icon name={adding ? "x" : "cam"} size={20} />{adding ? t("إغلاق", "Close") : t("أضف منتجًا", "Add a product", "ضيف منتج")}</button>}
      {adding && (
        <div style={{ marginTop: 12 }}>
          <ItemEditor shop={{ currency }} pickLabel={t("صوّر المنتج", "Photograph the product")} submitLabel={status === "approved" ? t("انشر المنتج", "Publish") : t("احفظ المنتج", "Save product")} onSaved={load} preview={(x) => (
            <><h2>{t("هكذا يظهر للعميل", "What customers will see", "هيظهر للعميل كده")}</h2>
              <div className="shopPreview"><img src={`/api/img/${x.image}`} alt="" /><div><small>{t("ينقصك من المحلات", "Missing piece, from a shop", "ناقصك من المحلات")}</small><b>{x.name || t("اسم المنتج", "Product name")}</b><div>{parseNumber(x.price) > 0 ? money(parseNumber(x.price), currency, lang) : t("السعر", "Price")}</div><small>{shop.name}{(x.address || shop.address) && `${t("، ", ", ")}${x.address || shop.address}`}</small></div></div></>
          )} />
        </div>
      )}
      <div className="sectionHead"><h2>{t("منتجاتك", "Your products")}</h2><span className="muted">{items.length}</span></div>
      {!items.length && <div className="card row"><Board className="tiny" art={["shirt-sky", "trouser-navy", "oxford-brown"]} /><p>{t("أول منتج تضيفه سيظهر في طقم مثل هذا، للعميل الذي يحتاج إليه.", "Your first product will appear inside outfits like this, for customers who are missing it.", "أول منتج هتضيفه هيظهر جوه أطقم زي ده، للعميل اللي محتاجه.")}</p></div>}
      <div className="list">
        {items.map((it) => (
          <div key={it.id}>
            <div className="line"><img src={`/api/img/${it.image}`} alt="" /><span>{it.name}<small>{stats.perItem[it.id] ? `${t("ظهور في الأطقم", "Shown in outfits")}: ${stats.perItem[it.id]}` : t("لم يظهر في طقم بعد", "Not shown in an outfit yet", "لسه ماظهرش في أي طقم")}</small></span><b>{money(it.shop!.price, it.shop!.currency!, lang)}</b>{!demo && <button className="round ghost" aria-label={t(`عدّل ${it.name}`, `Edit ${it.name}`)} aria-expanded={edit?.item.id === it.id} onClick={() => open(it)}><Icon name="edit" /></button>}</div>
            {edit?.item.id === it.id && (
              <div className="card">
                <PieceFields value={edit.item} onChange={(k, v) => setEdit({ ...edit, item: { ...edit.item, [k]: v } as Item })} />
                <label>{t("السعر", "Price")} ({currencyLabel(currency, lang)})<input inputMode="numeric" value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} /></label>
                <label>{t("المقاسات (افصل بينها بفاصلة)", "Sizes (separate with commas)", "المقاسات (افصل بينهم بفاصلة)")}<input value={edit.sizes} onChange={(e) => setEdit({ ...edit, sizes: e.target.value })} /></label>
                <label>{t("رابط المنتج", "Product link")}<input dir="ltr" value={edit.link} onChange={(e) => setEdit({ ...edit, link: e.target.value })} /></label>
                <label>{t("العنوان", "Address")}<input value={edit.address} onChange={(e) => setEdit({ ...edit, address: e.target.value })} /></label>
                {err && <p className="error" role="alert">{err}</p>}
                <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={save}>{t("حفظ", "Save")}</button><button className="btn secondary" onClick={remove}>{sure ? t("متأكد؟ احذفه", "Sure? Delete it") : t("احذف المنتج", "Delete product")}</button></div>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
