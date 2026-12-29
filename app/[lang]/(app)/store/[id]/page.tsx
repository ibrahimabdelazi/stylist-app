"use client";
import { A, useLang } from "@/components/Lang";
import { use, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Looks from "@/components/Looks";
import { getJson, sendJson } from "@/lib/client";
import { outfitCountText } from "@/lib/purchase";
import { money } from "@/lib/countries";
import { and, lower } from "@/lib/i18n";
import type { Item } from "@/lib/types";

interface Data { item: Item & { shopName?: string }; phone: string | null; count: number; unlocks: string[]; looks: Array<{ occasion: string; items: Item[] }>; wished: boolean; mySize: string | null; error?: string }

export default function Product({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params), { t, lang } = useLang();
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => { getJson(`/api/store/${id}`).then(setD); }, [id]);
  if (!d) return <p className="muted" role="status">{t("نفتح القطعة...", "Opening...", "بنفتح القطعة...")}</p>;
  if (d.error) return <><h1>{d.error}</h1><A className="btn" href="/store">{t("ارجع إلى التسوّق", "Back to shopping", "ارجع للتسوّق")}</A></>;
  const { item } = d, shop = item.shop!;
  const opened = () => { void fetch(`/api/store/${id}`, { method: "POST", keepalive: true }); };
  const wish = async () => { const r = await sendJson("/api/wishes", { itemId: id, on: !d.wished }); if (!r.error) setD({ ...d, wished: r.wished }); };
  return (
    <>
      <div className="cover">
        <img src={`/api/img/${item.image}`} alt={item.name} />
        <A className="round" aria-label={t("رجوع", "Back")} href="/store"><Icon name="back" /></A>
        <button className={`round end ${d.wished ? "on" : ""}`} aria-pressed={d.wished} aria-label={t("أضف إلى المفضلة", "Add to wish list", "ضيف للمفضلة")} onClick={wish}><Icon name="heart" fill={d.wished ? "currentColor" : "none"} /></button>
      </div>
      <div className="row priceRow"><div><h1 className="mid">{item.name}</h1><span className="muted">{item.shopName}</span></div><b className="cost">{money(shop.price, shop.currency!, lang)}</b></div>
      <ul className="sizes" aria-label={t("المقاسات المتوفرة", "Available sizes", "المقاسات المتاحة")}>{shop.sizes.map((s) => <li key={s} className={s === d.mySize ? "on" : ""}>{s}</li>)}</ul>
      {d.mySize ? <p className="muted">{t(`مقاسك ${d.mySize} متوفر.`, `Your size, ${d.mySize}, is available.`, `مقاسك ${d.mySize} موجود.`)}</p> : <p className="muted">{t("حدد مقاسك في", "Set your size in")} <A href="/me#limits">{t("ستايلي", "My style")}</A> {t("وسيظهر لك مميزًا هنا.", "and we'll highlight it here.", "وهنعلّملك عليه هنا.")}</p>}
      {d.unlocks.length > 0 && <p><b>{t(`تكمل ملابسك في: ${d.unlocks.join("، ")}.`, `Completes your outfits for: ${and(lang, d.unlocks.map((u) => lower(lang, u)))}.`, `هتكمّل لبسك في: ${d.unlocks.join("، ")}.`)}</b> {t("لم يكن عندك طقم كامل لها.", "You had no full outfit for that before.", "ماكانش عندك طقم كامل ليها.")}</p>}
      {d.looks.length > 0 && <><div className="sectionHead"><h2>{t("مع ملابسك", "With your clothes", "مع لبسك")}</h2><span className="muted">{outfitCountText(d.count, lang)}</span></div><Looks looks={d.looks.map((l) => ({ title: l.occasion, items: l.items }))} /></>}
      {shop.address && (
        <div className="card row place"><Icon name="pin" size={24} /><div><b>{shop.address}</b><small>{item.shopName}</small></div>
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`} target="_blank" rel="noopener noreferrer" onClick={opened}>{t("الخريطة", "Map")}</a></div>
      )}
      <div className="row buyRow">
        {shop.link && <a className="btn" href={shop.link} target="_blank" rel="noopener noreferrer" onClick={opened}>{t("اشترها أونلاين", "Buy online", "اشتريها أونلاين")}</a>}
        {d.phone && <a className="btn secondary" href={`tel:${d.phone}`} onClick={opened}><Icon name="phone" size={20} />{t("اتصل بالمحل", "Call the shop", "كلّم المحل")}</a>}
      </div>
    </>
  );
}
