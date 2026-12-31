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

type Res = Omit<PurchaseResult, "alternatives"> & { alternatives: Array<{ item: Item; count: number; shopName?: string }>; missing: Array<{ id: string; name: string; image: string; why: string; product?: Item; shopName?: string }> };
const TITLE = { buy: { ar: "اشترها", en: "Buy it", eg: "اشتريها" }, maybe: { ar: "فكّر قليلًا", en: "Think about it", eg: "فكّر شوية" }, skip: { ar: "لا أنصحك بها", en: "Skip it", eg: "بلاش تشتريها" } };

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
      <TopBar title={t("أشتريها أم لا؟", "Should I buy it?", "أشتريها ولا لأ؟")} back="/today" />
      <p className="muted">{t("صوّر القطعة في المحل، أو ارفع صورتها من هاتفك، وسنقارنها بملابسك ونقول لك رأينا.", "Take a photo in the shop or upload one from your phone. We'll compare it with your wardrobe and tell you what we think.", "صوّر القطعة في المحل، أو ارفع صورتها من موبايلك. هنقارنها بدولابك ونقولك رأينا.")}</p>
      <ItemEditor onSubmit={check} pickLabel={t("صوّر القطعة الآن", "Take a photo now", "صوّر القطعة دلوقتي")} submitLabel={t("ما رأيك؟", "What do you think?", "إيه رأيك؟")} />
    </>
  );
  return (
    <>
      <TopBar title={t("أشتريها أم لا؟", "Should I buy it?", "أشتريها ولا لأ؟")} onBack={() => setRes(null)} />
      <div className={`verdict ${res.verdict}`}>
        <img src={`/api/img/${piece.image}`} alt={piece.name} />
        <div><h2>{t(TITLE[res.verdict])}</h2><p>{res.reason}</p></div>
      </div>
      {res.outfits.length > 0 && (
        <>
          <div className="sectionHead"><h2>{t("ما يناسبها من دولابك", "Goes with it in your wardrobe", "اللي يليق معاها من دولابك")}</h2><span className="muted">{outfitCountText(res.count, lang)}</span></div>
          <Looks looks={res.outfits.map((o) => ({ title: o.occasion, items: o.items.map((i) => (i.id === CANDIDATE_ID ? { ...i, image: piece.image } : i)) }))} />
        </>
      )}
      {res.similar.length > 0 && <><h2>{t("عندك ما يشبهها", "You already own", "عندك شبهها")}</h2><ul className="scroller cards">{res.similar.map((i) => <li key={i.id}><A href={`/wardrobe/${i.id}`}><img className="thumb" src={`/api/img/${i.image}`} alt="" />{i.name}</A></li>)}</ul></>}
      {res.missing.length > 0 && (
        <>
          <h2>{t("ما ينقص دولابك", "What your wardrobe is missing", "ناقصك في دولابك")}</h2>
          <div className="card list">
            {res.missing.map((m) => {
              const p = m.product, body = <><img src={`/api/img/${p?.image ?? m.image}`} alt="" /><span>{p?.name ?? m.name}<small>{m.why}</small><small>{p ? <>{t("من", "From")} {m.shopName}</> : t("ليست في محلات ستايليستي في بلدك الآن.", "Not in Stylisti shops in your country right now.", "مش موجودة في محلات ستايليستي في بلدك دلوقتي.")}</small></span></>;
              return p
                ? <A className="line" key={m.id} href={`/store/${p.id}`}>{body}<b>{money(p.shop!.price, p.shop!.currency!, lang)}</b><Icon name="next" size={18} /></A>
                : <div className="line" key={m.id}>{body}</div>;
            })}
          </div>
        </>
      )}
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
        {saved ? <p role="status">{t("أضفناها إلى دولابك.", "Added to your wardrobe.", "ضفناها لدولابك.")}</p> : <button className="btn" onClick={bought}>{t("اشتريتها، أضفها إلى دولابي", "I bought it, add it to my wardrobe", "اشتريتها، ضيفها لدولابي")}</button>}
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn secondary" onClick={() => setRes(null)}>{t("جرّب قطعة أخرى", "Check another piece", "جرّب قطعة تانية")}</button>
      </div>
    </>
  );
}
