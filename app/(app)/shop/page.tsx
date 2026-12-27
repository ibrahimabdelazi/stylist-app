"use client";
// لوحة المحل: الأرقام، واللي ناقص في دواليب العملاء، والمنتجات
import { useEffect, useState } from "react";
import Board, { artPieces } from "@/components/Board";
import Icon, { Star } from "@/components/Icon";
import ItemEditor from "@/components/ItemEditor";
import PieceFields from "@/components/PieceFields";
import { getJson, sendJson } from "@/lib/client";
import { longDay } from "@/lib/days";
import type { ShopStats } from "@/lib/stats";
import type { Item, Shop } from "@/lib/types";

interface Data { shop: Shop | null; stats: ShopStats; demand: Array<{ name: string; wardrobes: number }>; error?: string }
interface Edit { item: Item; price: string; sizes: string; link: string; address: string }

export default function ShopPage() {
  const [d, setD] = useState<Data | null>(null); const [items, setItems] = useState<Item[]>([]);
  const [adding, setAdding] = useState(false); const [edit, setEdit] = useState<Edit | null>(null); const [sure, setSure] = useState(false); const [err, setErr] = useState("");
  const load = async () => { const r = await getJson("/api/shop"); setD(r); if (r.shop) setItems((await getJson("/api/items?source=shop")).items ?? []); };
  useEffect(() => { load(); }, []);
  if (!d) return <p className="muted" role="status">بنفتح المحل...</p>;
  if (d.error) return <p className="error" role="alert">{d.error}</p>;
  if (!d.shop) return (
    <>
      <h1>عندك محل؟</h1>
      <p>ضيف منتجاتك وهتظهر للعميل اللي ناقصه القطعة دي في طقمه. الاشتراك مجاني لفترة محدودة.</p>
      <div className="stack"><a className="btn" href="/shops#form">سجّل محلك</a><button className="btn secondary" onClick={async () => { await sendJson("/api/shop", { demo: true }); load(); }}>جرّب كمحل تجريبي</button></div>
    </>
  );
  const { shop, stats, demand } = d;
  const open = (item: Item) => { setSure(false); setErr(""); setEdit(edit?.item.id === item.id ? null : { item, price: String(item.shop!.price), sizes: item.shop!.sizes.join("، "), link: item.shop!.link ?? "", address: item.shop!.address ?? "" }); };
  async function save() {
    const { item, ...rest } = edit!;
    if (!(Number(rest.price) > 0)) return setErr("اكتب السعر");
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
      <div className="row pageHead"><div><h1>{shop.name}</h1><span className="muted">الاشتراك مجاني لحد {longDay(shop.freeUntil)} {shop.freeUntil.slice(0, 4)}</span></div></div>
      <dl className="stats">
        <div><dd>{stats.shown}</dd><dt>ظهور في أطقم العملاء</dt></div>
        <div><dd>{stats.saved}</dd><dt>حفظوا منتج</dt></div>
        <div><dd>{stats.opened}</dd><dt>فتحوا مكان الشراء</dt></div>
      </dl>
      <div className="need plain"><div><b><Star size={18} />العملاء ناقصهم إيه؟</b><p>{demand.length ? demand.map((n) => `${n.name} ناقصة في ${n.wardrobes} دولاب`).join("، و") + "." : "لسه عدد العملاء قليل. لما يزيد هنقولك أكتر قطع ناقصاهم، من غير أي بيانات عنهم."}</p></div></div>
      <button className="btn" aria-expanded={adding} onClick={() => setAdding(!adding)}><Icon name={adding ? "x" : "cam"} size={20} />{adding ? "اقفل" : "ضيف منتج"}</button>
      {adding && (
        <div style={{ marginTop: 12 }}>
          <ItemEditor shop pickLabel="صوّر المنتج" submitLabel="انشر المنتج" onSaved={load} preview={(x) => (
            <><h2>كده هيظهر للعميل</h2>
              <div className="shopPreview"><img src={`/api/img/${x.image}`} alt="" /><div><small>ناقصك من المحلات</small><b>{x.name || "اسم المنتج"}</b><div>{x.price ? `${x.price} جنيه` : "السعر"}</div><small>{shop.name}{(x.address || shop.address) && `، ${x.address || shop.address}`}</small></div></div></>
          )} />
        </div>
      )}
      <div className="sectionHead"><h2>منتجاتك</h2><span className="muted">{items.length}</span></div>
      {!items.length && <div className="card row"><Board className="tiny" pieces={artPieces(["shirt-sky", "trouser-navy", "oxford-brown"])} /><p>أول منتج تضيفه هيظهر جوه أطقم زي دي، للعميل اللي ناقصه.</p></div>}
      <div className="list">
        {items.map((it) => (
          <div key={it.id}>
            <div className="line"><img src={`/api/img/${it.image}`} alt="" /><span>{it.name}<small>{stats.perItem[it.id] ? `ظهور في الأطقم: ${stats.perItem[it.id]}` : "لسه مظهرش في طقم"}</small></span><b>{it.shop!.price}</b><button className="round ghost" aria-label={`عدّل ${it.name}`} aria-expanded={edit?.item.id === it.id} onClick={() => open(it)}><Icon name="edit" /></button></div>
            {edit?.item.id === it.id && (
              <div className="card">
                <PieceFields value={edit.item} onChange={(k, v) => setEdit({ ...edit, item: { ...edit.item, [k]: v } as Item })} />
                <label>السعر (جنيه)<input inputMode="numeric" value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} /></label>
                <label>المقاسات (افصل بفاصلة)<input value={edit.sizes} onChange={(e) => setEdit({ ...edit, sizes: e.target.value })} /></label>
                <label>لينك المنتج<input dir="ltr" value={edit.link} onChange={(e) => setEdit({ ...edit, link: e.target.value })} /></label>
                <label>العنوان<input value={edit.address} onChange={(e) => setEdit({ ...edit, address: e.target.value })} /></label>
                {err && <p className="error" role="alert">{err}</p>}
                <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={save}>حفظ</button><button className="btn secondary" onClick={remove}>{sure ? "متأكد؟ امسحه" : "امسح المنتج"}</button></div>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
