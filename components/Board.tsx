"use client";
// الطقم مفرود: كل قطعة في مكانها ومفيش قطعة مغطية التانية. نفس الشكل للطقم الكبير والمصغّر.
import { BOARD_RATIO, flatLay } from "@/lib/flatlay";
import { ART, artName, artUrl, type ArtId } from "@/lib/art";
import { money } from "@/lib/countries";
import { comma, DEFAULT_CTX } from "@/lib/i18n";
import { useCountry, useLang } from "./Lang";
import type { Category } from "@/lib/types";

export interface BoardPiece { id: string; category: Category; name: string; src: string; framed?: boolean; price?: number; currency?: string }

/** قطعة محفوظة. الصور الأصلية بتتحفظ JPEG فبتاخد إطار، وأي نوع تاني من غير خلفية. */
export const toPiece = (it: { id: string; category: Category; name: string; image: string; shop?: { price: number; currency?: string } }): BoardPiece =>
  ({ id: it.id, category: it.category, name: it.name, src: `/api/img/${it.image}`, framed: /\.jpe?g$/i.test(it.image), price: it.shop?.price, currency: it.shop?.currency });

interface Props { pieces?: BoardPiece[]; art?: readonly ArtId[]; // رسومات جاهزة، اسمها بلغة الصفحة
  onPick?: (p: BoardPiece) => void; busy?: string; prices?: boolean; className?: string; label?: string }

export default function Board({ pieces: given = [], art, onPick, busy = "", prices, className = "", label }: Props) {
  const { t, lang } = useLang(), country = useCountry() ?? DEFAULT_CTX.country;
  const pieces = art ? art.map((id): BoardPiece => ({ id, category: ART[id].category, name: artName(id, { lang, country }), src: artUrl(id) })) : given;
  const boxes = flatLay(pieces.map((p) => p.category));
  return (
    <div className={`board ${className}`} style={{ aspectRatio: BOARD_RATIO }} {...(onPick ? {} : { role: "img", "aria-label": label ?? comma(lang, pieces.map((p) => p.name)) })}>
      {pieces.map((p, i) => {
        const b = boxes[i], style = { left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` };
        const body = <><img className={p.framed ? "framed" : ""} src={p.src} alt="" loading={onPick ? undefined : "lazy"} />{prices && p.price && <span className="price">{money(p.price, p.currency!, lang)}</span>}</>;
        return onPick
          ? <button key={p.category} className="lay" aria-label={t(`غيّر ${p.name}`, `Change ${p.name}`)} aria-busy={busy === p.id} disabled={!!busy} onClick={() => onPick(p)} style={style}>{body}</button>
          : <span key={p.category} className="lay" style={style}>{body}</span>;
      })}
    </div>
  );
}
