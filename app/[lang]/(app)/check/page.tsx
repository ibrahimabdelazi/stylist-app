"use client";
import { A, useLang } from "@/components/Lang";
import { useState } from "react";
import ItemEditor, { type Draft } from "@/components/ItemEditor";
import Icon from "@/components/Icon";
import Looks from "@/components/Looks";
import TopBar from "@/components/TopBar";
import { sendJson } from "@/lib/client";
import { money } from "@/lib/countries";
import type { Item } from "@/lib/types";
import { CANDIDATE_ID, outfitCountText, type PurchaseResult } from "@/lib/purchase";

type Res = Omit<PurchaseResult, "alternatives"> & { alternatives: Array<{ item: Item; count: number; shopName?: string }> };
const TITLE = { buy: { ar: "اشترها", en: "Buy it" }, maybe: { ar: "فكّر قليلًا", en: "Think about it" }, skip: { ar: "لا تشترها", en: "Skip it" } };

export default function Check() {
  const { t, lang } = useLang();
  const [piece, setPiece] = useState<Draft | null>(null); const [res, setRes] = useState<Res | null>(null);
  const [saved, setSaved] = useState(false); const [err, setErr] = useState("");

  async function check(d: Draft) {
    const r = await sendJson("/api/check", d);
    if (r.error) return r.error as string;
    setPiece(d); setRes(r); setSaved(false); setErr("");
  }
  async function bought() {
    const r = await sendJson("/api/items", { ...piece, source: "wardrobe" });
    if (r.error) return setErr(r.error);
    setSaved(true);
  }

  if (!res || !piece) return (
    <>
      <TopBar title={t("أشتريها أم لا؟", "Should I buy it?")} back="/today" />
      <p className="muted">{t("صوّر القطعة في المحل، أو ارفع صورتها من هاتفك. سنقارنها بدولابك ونخبرك برأينا.", "Take a photo in the shop or upload one from your phone. We'll compare it with your wardrobe and tell you what we think.")}</p>
      <ItemEditor onSubmit={check} pickLabel={t("اختر صورة القطعة", "Choose a photo")} submitLabel={t("ما رأيك؟", "What do you think?")} />
    </>
  );
  return (
    <>
      <TopBar title={t("أشتريها أم لا؟", "Should I buy it?")} onBack={() => setRes(null)} />
      <div className={`verdict ${res.verdict}`}>
        <img src={`/api/img/${piece.image}`} alt={piece.name} />
        <div><h2>{t(TITLE[res.verdict])}</h2><p>{res.reason}</p></div>
      </div>
      {res.verdict !== "skip" && res.outfits.length > 0 && (
        <>
          <div className="sectionHead"><h2>{t("تلبسها مع", "Wear it with")}</h2><span className="muted">{outfitCountText(res.count, lang)}</span></div>
          <Looks looks={res.outfits.map((o) => ({ title: o.occasion, items: o.items.map((i) => (i.id === CANDIDATE_ID ? { ...i, image: piece.image } : i)) }))} />
        </>
      )}
      {res.similar.length > 0 && <><h2>{t("لديك ما يشبهها", "You already own")}</h2><ul className="scroller cards">{res.similar.map((i) => <li key={i.id}><A href={`/wardrobe/${i.id}`}><img className="thumb" src={`/api/img/${i.image}`} alt="" />{i.name}</A></li>)}</ul></>}
      {res.alternatives.length > 0 && <h2>{t("بدائل من المحلات", "Alternatives from shops")}</h2>}
      {res.alternatives.length > 0 && (
        <div className="card list">
          {res.alternatives.map(({ item, count, shopName }) => (
            <A className="line" key={item.id} href={`/store/${item.id}`}>
              <img src={`/api/img/${item.image}`} alt="" /><span>{item.name}<small>{outfitCountText(count, lang)}{t("، من ", ", from ")}{shopName}</small></span><b>{money(item.shop!.price, item.shop!.currency!, lang)}</b><Icon name="next" size={18} />
            </A>
          ))}
        </div>
      )}
      <div className="stack">
        {saved ? <p role="status">{t("أضفناها إلى دولابك.", "Added to your wardrobe.")}</p> : <button className="btn" onClick={bought}>{t("اشتريتها، أضفها إلى دولابي", "I bought it, add it to my wardrobe")}</button>}
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn secondary" onClick={() => setRes(null)}>{t("جرّب قطعة أخرى", "Check another piece")}</button>
      </div>
    </>
  );
}
