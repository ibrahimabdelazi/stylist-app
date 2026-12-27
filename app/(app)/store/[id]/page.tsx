"use client";
import { use, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Looks from "@/components/Looks";
import { getJson, sendJson } from "@/lib/client";
import { outfitCountText } from "@/lib/purchase";
import type { Item } from "@/lib/types";

interface Data { item: Item & { shopName?: string }; phone: string | null; count: number; unlocks: string[]; looks: Array<{ occasion: string; items: Item[] }>; wished: boolean; mySize: string | null; error?: string }

export default function Product({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => { getJson(`/api/store/${id}`).then(setD); }, [id]);
  if (!d) return <p className="muted" role="status">بنفتح القطعة...</p>;
  if (d.error) return <><h1>{d.error}</h1><a className="btn" href="/store">ارجع للتسوق</a></>;
  const { item } = d, shop = item.shop!;
  const opened = () => { void fetch(`/api/store/${id}`, { method: "POST", keepalive: true }); };
  const wish = async () => { const r = await sendJson("/api/wishes", { itemId: id, on: !d.wished }); if (!r.error) setD({ ...d, wished: r.wished }); };
  return (
    <>
      <div className="cover">
        <img src={`/api/img/${item.image}`} alt={item.name} />
        <a className="round" aria-label="رجوع" href="/store"><Icon name="back" /></a>
        <button className={`round end ${d.wished ? "on" : ""}`} aria-pressed={d.wished} aria-label="نفسي فيها" onClick={wish}><Icon name="heart" fill={d.wished ? "currentColor" : "none"} /></button>
      </div>
      <div className="row priceRow"><div><h1 className="mid">{item.name}</h1><span className="muted">{item.shopName}</span></div><b className="cost">{shop.price} جنيه</b></div>
      <ul className="sizes" aria-label="المقاسات الموجودة">{shop.sizes.map((s) => <li key={s} className={s === d.mySize ? "on" : ""}>{s}</li>)}</ul>
      {d.mySize ? <p className="muted">مقاسك {d.mySize} موجود.</p> : <p className="muted">اكتب مقاسك في <a href="/me#limits">ستايلي</a> ونعلّملك عليه هنا.</p>}
      {d.unlocks.length > 0 && <p><b>هتكمّل بيها أطقم {d.unlocks.join(" و")}</b>، ومكنش عندك طقم كامل ليها.</p>}
      {d.looks.length > 0 && <><div className="sectionHead"><h2>شكلها مع لبسك</h2><span className="muted">{outfitCountText(d.count)}</span></div><Looks looks={d.looks.map((l) => ({ title: l.occasion, items: l.items }))} /></>}
      {shop.address && (
        <div className="card row place"><Icon name="pin" size={24} /><div><b>{shop.address}</b><small>{item.shopName}</small></div>
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`} target="_blank" rel="noopener noreferrer" onClick={opened}>الخريطة</a></div>
      )}
      <div className="row buyRow">
        {shop.link && <a className="btn" href={shop.link} target="_blank" rel="noopener noreferrer" onClick={opened}>اشتريها أونلاين</a>}
        {d.phone && <a className="btn secondary" href={`tel:${d.phone}`} onClick={opened}><Icon name="phone" size={20} />كلّم المحل</a>}
      </div>
    </>
  );
}
