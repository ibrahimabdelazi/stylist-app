"use client";
// أول مرة: 5 أسئلة، وآخرهم قطع أساسية تتعلّم من غير تصوير
import { CountrySelect, LangSelect, useCountry, useLang } from "@/components/Lang";
import { useState } from "react";
import Board from "@/components/Board";
import Icon from "@/components/Icon";
import { ART, artName, artUrl, basicsFor, LOOKS, type ArtId } from "@/lib/art";
import { sendJson, setCountry } from "@/lib/client";
import { COLOR_FAMILIES, COLOR_HEX, colorName } from "@/lib/colors";
import type { StyleId } from "@/lib/db";
import { CLOTHES_SIZES, SHOE_SIZES, STYLES } from "@/lib/profile";
import { missingForOutfit, missingText } from "@/lib/start";
import type { Gender } from "@/lib/types";
import { pieceCount } from "@/lib/wardrobe";

const STYLE_LOOKS: Record<Gender, Partial<Record<StyleId, ArtId[]>>> = {
  men: { classic: LOOKS.workMen, casual: LOOKS.outingMen, evening: LOOKS.weddingMen },
  women: { classic: LOOKS.workWomen, casual: LOOKS.outingWomen, modest: LOOKS.modest, evening: LOOKS.weddingWomen },
  unisex: { classic: LOOKS.workMen, casual: LOOKS.outingWomen, modest: LOOKS.modest, evening: LOOKS.weddingWomen },
};
const STEPS = 5;

export default function Start() {
  const { t, lang, to } = useLang(), country = useCountry() ?? "EG";
  const [step, setStep] = useState(1); const [gender, setGender] = useState<Gender | null>(null);
  const [styles, setStyles] = useState<StyleId[]>([]); const [avoid, setAvoid] = useState<string[]>([]);
  const [sizes, setSizes] = useState({ clothes: "", shoes: "" }); const [basics, setBasics] = useState<ArtId[]>([]);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const g = gender ?? "unisex", flip = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const need = basics.length ? missingForOutfit(basics.map((id) => ART[id].category)) : []; // السيرفر بيحسب معاها اللي في الدولاب من قبل
  const move = (n: number) => { setStep(n); scrollTo(0, 0); };

  async function finish() {
    setBusy(true); setErr("");
    const r = await sendJson("/api/start", { country, gender: g, styles, avoid, sizes, basics });
    if (r.error) { setBusy(false); return setErr(r.error); }
    location.href = to(basics.length ? "/today" : "/wardrobe");
  }

  return (
    <>
      <div className="steps" role="img" aria-label={t(`خطوة ${step} من ${STEPS}`, `Step ${step} of ${STEPS}`)}>{Array.from({ length: STEPS }, (_, i) => <i key={i} className={i < step ? "on" : ""} />)}</div>
      {step === 1 && (
        <>
          <h1>{t("لمن ننسّق الملابس؟", "Who are we styling?", "بننسّق لمين؟")}</h1>
          <div className="choices">
            {([["men", t("رجال", "Men", "رجالي"), LOOKS.outingMen], ["women", t("نساء", "Women", "حريمي"), LOOKS.outingWomen]] as const).map(([k, name, look]) => <button key={k} aria-pressed={gender === k} onClick={() => { setGender(k); setStyles([]); setBasics([]); }}><Board art={look} />{name}</button>)}
          </div>
          <button className="link" aria-pressed={gender === "unisex"} onClick={() => { setGender("unisex"); setStyles([]); setBasics([]); move(2); }}>{t("الاثنان", "Both", "الاتنين")}</button>
          <label>{t("بلدك (نحدد منه العملة والمحلات والمناسبات)", "Your country (sets currency, shops and occasions)", "بلدك (بنحدد منه العملة والمحلات والمناسبات)")}<CountrySelect onChange={(c) => { setCountry(c); setBasics([]); }} /></label>
          <label>{t("اللغة", "Language")}<LangSelect /></label>
        </>
      )}
      {step === 2 && (
        <>
          <h1>{t("ما الستايل الأقرب إليك؟", "Which style is closest to yours?", "أنهي ستايل أقرب ليك؟")}</h1><p className="muted">{t("اختر واحدًا أو اثنين.", "Pick one or two.", "اختار واحد أو اتنين.")}</p>
          <div className="choices">
            {(Object.entries(STYLE_LOOKS[g]) as Array<[StyleId, ArtId[]]>).map(([k, look]) => (
              <button key={k} aria-pressed={styles.includes(k)} disabled={!styles.includes(k) && styles.length === 2} onClick={() => setStyles(flip(styles, k))}><Board art={look} />{t(STYLES[k])}</button>
            ))}
          </div>
        </>
      )}
      {step === 3 && (
        <>
          <h1>{t("هل توجد ألوان لا تحبها؟", "Any colors you don't like?", "فيه ألوان مش بتحبها؟")}</h1><p className="muted">{t("لن نقترحها عليك من المحلات. إذا لم يكن هناك شيء، فتابع.", "We won't suggest them from shops. If there are none, carry on.", "مش هنقترحها عليك من المحلات. لو مفيش، كمّل.")}</p>
          <div className="chips">{COLOR_FAMILIES.map((c) => <button key={c} className={`chip dot ${avoid.includes(c) ? "on" : ""}`} aria-pressed={avoid.includes(c)} onClick={() => setAvoid(flip(avoid, c))}><i style={{ background: COLOR_HEX[c] }} />{colorName(c, lang)}</button>)}</div>
        </>
      )}
      {step === 4 && (
        <>
          <h1>{t("ما مقاسك؟", "What's your size?", "مقاسك كام؟")}</h1><p className="muted">{t("لنبيّن لك المنتجات التي بمقاسك. إذا لم تكن متأكدًا، فتابع.", "So we can highlight products in your size. Not sure? Carry on.", "عشان نعلّملك على المنتجات اللي بمقاسك. لو مش متأكد، كمّل.")}</p>
          <b>{t("الملابس", "Clothes", "اللبس")}</b><div className="chips">{CLOTHES_SIZES.map((s) => <button key={s} className={`chip ${sizes.clothes === s ? "on" : ""}`} aria-pressed={sizes.clothes === s} onClick={() => setSizes({ ...sizes, clothes: sizes.clothes === s ? "" : s })}>{s}</button>)}</div>
          <b>{t("الحذاء (مقاس أوروبي)", "Shoes (EU size)", "الجزمة (مقاس أوروبي)")}</b><div className="chips">{SHOE_SIZES.map((s) => <button key={s} className={`chip ${sizes.shoes === s ? "on" : ""}`} aria-pressed={sizes.shoes === s} onClick={() => setSizes({ ...sizes, shoes: sizes.shoes === s ? "" : s })}>{s}</button>)}</div>
        </>
      )}
      {step === 5 && (
        <>
          <h1>{t("ماذا عندك من هذه القطع؟", "Which of these do you own?", "عندك إيه من القطع دي؟")}</h1><p className="muted">{t("حدد ما عندك لترى أول طقم بدون تصوير. هذه صور توضيحية، وتستطيع إضافة صور قطعك لاحقًا.", "Tick what you own to get your first outfit without taking photos. These are example pictures; you can add your real pieces later.", "علّم على اللي عندك وهتاخد أول طقم من غير ما تصوّر حاجة. دي صور توضيحية، وتقدر تضيف صور قطعك بعدين.")}</p>
          <div className="basics">{basicsFor(g, country).map((id) => <button key={id} aria-pressed={basics.includes(id)} onClick={() => { setErr(""); setBasics(flip(basics, id)); }}><img src={artUrl(id)} alt="" />{artName(id, { lang, country })}{basics.includes(id) && <span className="tick"><Icon name="check" size={16} width={2.8} /></span>}</button>)}</div>
        </>
      )}
      <div className="row footBar" style={{ flexWrap: "wrap" }}>
        {err ? <p className="error footNote" role="alert">{err}</p> : step === STEPS && need.length > 0 && <p className="muted footNote" role="status">{missingText(need, lang)}</p>}
        {step > 1 && <button className="btn secondary back" onClick={() => move(step - 1)}>{t("رجوع", "Back")}</button>}
        {step < STEPS
          ? <button className="btn" disabled={step === 1 && !gender} onClick={() => move(step + 1)}>{t("التالي", "Next", "كمّل")}</button>
          : <button className="btn" disabled={busy} onClick={finish}>{busy ? t("نجهز دولابك...", "Setting up your wardrobe...", "بنجهز دولابك...") : basics.length ? t(`جهّز دولابي (${pieceCount(basics.length)})`, `Set up my wardrobe (${pieceCount(basics.length, lang)})`, `جهّز دولابي (${pieceCount(basics.length, lang)})`) : t("لا شيء منها، سأصوّر قطعي", "None of these, I'll take photos", "ولا واحدة، هصوّر قطعي")}</button>}
      </div>
    </>
  );
}
