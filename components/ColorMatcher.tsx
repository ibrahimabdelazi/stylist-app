"use client";
// اختار لون عندك وشوف اللي يليق معاه على رسمة طقم. كل البيانات جاية من lib/colorguide.ts.
import { useEffect, useState } from "react";
import { useLang } from "./Lang";
import { COLOR_HEX, colorName, isDark } from "@/lib/colors";
import { COLOR_GUIDE } from "@/lib/colorguide";
import { garmentShape } from "@/lib/svg";
import type { Category } from "@/lib/types";

const PIECES = [["bottom", "بنطلون", "Trousers"], ["top", "قميص أو بلوزة", "Shirt or blouse"], ["dress", "فستان أو عباية", "Dress or abaya"]] as const;
type Piece = (typeof PIECES)[number][0];

const Shape = ({ category, color, label }: { category: Category; color: string; label: string }) => (
  <li><svg viewBox="20 20 160 160" aria-hidden="true" dangerouslySetInnerHTML={{ __html: garmentShape(category, COLOR_HEX[color]) }} /><span>{label}</span></li>
);

export default function ColorMatcher() {
  const { lang, t } = useLang(), name = (c: string) => (lang === "ar" ? c : colorName(c, lang)), low = (c: string) => name(c).toLowerCase();
  const [id, setId] = useState("olive"), [piece, setPiece] = useState<Piece>("bottom"), [match, setMatch] = useState("");
  useEffect(() => {
    const read = () => { const h = location.hash.slice(1); if (COLOR_GUIDE.some((g) => g.id === h)) { setId(h); setMatch(""); } };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const guide = COLOR_GUIDE.find((g) => g.id === id)!;
  const other = guide.matches.includes(match) ? match : guide.matches[0];
  const pick = (next: string) => { setId(next); setMatch(""); history.replaceState(null, "", `#${next}`); };
  const shoes = isDark(guide.color) && isDark(other) ? "أبيض" : [guide.color, other].includes("أسود") ? "أسود" : "بني";

  return (
    <div className="matcher">
      <div>
        <h2>{t("لون القطعة التي عندك", "The color you have", "لون القطعة اللي عندك")}</h2>
        <div className="colorGrid">
          {COLOR_GUIDE.map((g) => (
            <button key={g.id} className={g.id === id ? "on" : ""} aria-pressed={g.id === id} onClick={() => pick(g.id)}>
              <i style={{ background: COLOR_HEX[g.color] }} />{name(g.color)}
            </button>
          ))}
        </div>
      </div>
      <div className="card" aria-live="polite">
        <h2>{t(`ألوان تليق مع ال${name(guide.color)}`, `Colors that go with ${low(guide.color)}`)}</h2>
        <div className="chips">
          {guide.matches.map((c) => (
            <button key={c} className={`chip dot ${c === other ? "on" : ""}`} aria-pressed={c === other} onClick={() => setMatch(c)}><i style={{ background: COLOR_HEX[c] }} />{name(c)}</button>
          ))}
        </div>
        <div className="postOutfit">
          <ul>
            {piece === "dress"
              ? <><Shape category="dress" color={guide.color} label={t(`فستان أو عباية: ${name(guide.color)}`, `Dress or abaya: ${low(guide.color)}`)} /><Shape category="shoes" color={other} label={t(`الحذاء أو الطرحة: ${name(other)}`, `Shoes or hijab: ${low(other)}`, `الجزمة أو الطرحة: ${name(other)}`)} /></>
              : <>
                  <Shape category="top" color={piece === "top" ? guide.color : other} label={`${t("فوق", "Top")}: ${low(piece === "top" ? guide.color : other)}`} />
                  <Shape category="bottom" color={piece === "bottom" ? guide.color : other} label={`${t("تحت", "Bottom")}: ${low(piece === "bottom" ? guide.color : other)}`} />
                  <Shape category="shoes" color={shoes} label={`${t("حذاء", "Shoes", "جزمة")}: ${low(shoes)}`} />
                </>}
          </ul>
        </div>
        <div className="chips" role="group" aria-label={t("نوع القطعة", "Type of piece")}>{PIECES.map(([p, ar, en]) => <button key={p} className={`chip ${p === piece ? "on" : ""}`} aria-pressed={p === piece} onClick={() => setPiece(p)}>{t(ar, en)}</button>)}</div>
        <p>{t(guide.note)}</p>
        <p className="muted"><b>{t("انتبه مع:", "Be careful with:", "خد بالك من:")}</b> {t(guide.careful)}</p>
      </div>
    </div>
  );
}
