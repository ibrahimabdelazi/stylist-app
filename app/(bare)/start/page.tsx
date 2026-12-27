"use client";
// أول مرة: 5 أسئلة، وآخرهم قطع أساسية تتعلّم من غير تصوير
import { useState } from "react";
import Board, { artPieces } from "@/components/Board";
import Icon from "@/components/Icon";
import { ART, artUrl, BASICS, LOOKS, type ArtId } from "@/lib/art";
import { sendJson } from "@/lib/client";
import { COLOR_FAMILIES, COLOR_HEX } from "@/lib/colors";
import type { StyleId } from "@/lib/db";
import { CLOTHES_SIZES, SHOE_SIZES, STYLES } from "@/lib/profile";
import type { Gender } from "@/lib/types";
import { pieceCount } from "@/lib/wardrobe";

const STYLE_LOOKS: Record<Gender, Partial<Record<StyleId, ArtId[]>>> = {
  men: { classic: LOOKS.workMen, casual: LOOKS.outingMen, evening: LOOKS.weddingMen },
  women: { classic: LOOKS.workWomen, casual: LOOKS.outingWomen, modest: LOOKS.modest, evening: LOOKS.weddingWomen },
  unisex: { classic: LOOKS.workMen, casual: LOOKS.outingWomen, modest: LOOKS.modest, evening: LOOKS.weddingWomen },
};
const STEPS = 5;

export default function Start() {
  const [step, setStep] = useState(1); const [gender, setGender] = useState<Gender | null>(null);
  const [styles, setStyles] = useState<StyleId[]>([]); const [avoid, setAvoid] = useState<string[]>([]);
  const [sizes, setSizes] = useState({ clothes: "", shoes: "" }); const [basics, setBasics] = useState<ArtId[]>([]);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const g = gender ?? "unisex", flip = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const move = (n: number) => { setStep(n); scrollTo(0, 0); };

  async function finish() {
    setBusy(true); setErr("");
    const r = await sendJson("/api/start", { gender: g, styles, avoid, sizes, basics });
    if (r.error) { setBusy(false); return setErr(r.error); }
    location.href = basics.length ? "/today" : "/wardrobe";
  }

  return (
    <>
      <div className="steps" role="img" aria-label={`خطوة ${step} من ${STEPS}`}>{Array.from({ length: STEPS }, (_, i) => <i key={i} className={i < step ? "on" : ""} />)}</div>
      {step === 1 && (
        <>
          <h1>بتنسّق لبس مين؟</h1>
          <div className="choices">
            {([["men", "رجالي", LOOKS.outingMen], ["women", "حريمي", LOOKS.outingWomen]] as const).map(([k, name, look]) => <button key={k} aria-pressed={gender === k} onClick={() => { setGender(k); setStyles([]); setBasics([]); }}><Board pieces={artPieces([...look])} />{name}</button>)}
          </div>
          <button className="link" aria-pressed={gender === "unisex"} onClick={() => { setGender("unisex"); setStyles([]); setBasics([]); move(2); }}>الاتنين</button>
        </>
      )}
      {step === 2 && (
        <>
          <h1>أنهي لبس أقرب ليك؟</h1><p className="muted">اختار واحد أو اتنين.</p>
          <div className="choices">
            {(Object.entries(STYLE_LOOKS[g]) as Array<[StyleId, ArtId[]]>).map(([k, look]) => (
              <button key={k} aria-pressed={styles.includes(k)} disabled={!styles.includes(k) && styles.length === 2} onClick={() => setStyles(flip(styles, k))}><Board pieces={artPieces(look)} />{STYLES[k]}</button>
            ))}
          </div>
        </>
      )}
      {step === 3 && (
        <>
          <h1>فيه ألوان مش بتحبها؟</h1><p className="muted">مش هنقترحها عليك من المحلات. لو مفيش، كمّل.</p>
          <div className="chips">{COLOR_FAMILIES.map((c) => <button key={c} className={`chip dot ${avoid.includes(c) ? "on" : ""}`} aria-pressed={avoid.includes(c)} onClick={() => setAvoid(flip(avoid, c))}><i style={{ background: COLOR_HEX[c] }} />{c}</button>)}</div>
        </>
      )}
      {step === 4 && (
        <>
          <h1>مقاسك إيه؟</h1><p className="muted">عشان نعلّملك على المنتجات اللي بمقاسك. لو مش متأكد، كمّل.</p>
          <b>اللبس</b><div className="chips">{CLOTHES_SIZES.map((s) => <button key={s} className={`chip ${sizes.clothes === s ? "on" : ""}`} aria-pressed={sizes.clothes === s} onClick={() => setSizes({ ...sizes, clothes: sizes.clothes === s ? "" : s })}>{s}</button>)}</div>
          <b>الجزمة</b><div className="chips">{SHOE_SIZES.map((s) => <button key={s} className={`chip ${sizes.shoes === s ? "on" : ""}`} aria-pressed={sizes.shoes === s} onClick={() => setSizes({ ...sizes, shoes: sizes.shoes === s ? "" : s })}>{s}</button>)}</div>
        </>
      )}
      {step === 5 && (
        <>
          <h1>عندك إيه من دول؟</h1><p className="muted">علّم على اللي عندك، وتاخد أول طقم من غير ما تصوّر حاجة. الصور دي رسومات، وتقدر تضيف قطعك بصورها بعدين.</p>
          <div className="basics">{BASICS[g].map((id) => <button key={id} aria-pressed={basics.includes(id)} onClick={() => setBasics(flip(basics, id))}><img src={artUrl(id)} alt="" />{ART[id].name}{basics.includes(id) && <span className="tick"><Icon name="check" size={16} width={2.8} /></span>}</button>)}</div>
        </>
      )}
      {err && <p className="error" role="alert">{err}</p>}
      <div className="row footBar">
        {step > 1 && <button className="btn secondary back" onClick={() => move(step - 1)}>رجوع</button>}
        {step < STEPS
          ? <button className="btn" disabled={step === 1 && !gender} onClick={() => move(step + 1)}>كمّل</button>
          : <button className="btn" disabled={busy} onClick={finish}>{busy ? "بنجهز دولابك..." : basics.length ? `اخترت ${pieceCount(basics.length)}، جهّز دولابي` : "مفيش منهم، هصوّر قطعي"}</button>}
      </div>
    </>
  );
}
