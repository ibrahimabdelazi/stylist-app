// الطقم مفرود: كل قطعة في مكانها ومفيش قطعة مغطية التانية. نفس الشكل للطقم الكبير والمصغّر.
import { BOARD_RATIO, flatLay } from "@/lib/flatlay";
import { ART, artUrl, type ArtId } from "@/lib/art";
import type { Category } from "@/lib/types";

export interface BoardPiece { id: string; category: Category; name: string; src: string; framed?: boolean; price?: number }

/** قطعة محفوظة. الصور الأصلية بتتحفظ JPEG فبتاخد إطار، وأي نوع تاني من غير خلفية. */
export const toPiece = (it: { id: string; category: Category; name: string; image: string; shop?: { price: number } }): BoardPiece =>
  ({ id: it.id, category: it.category, name: it.name, src: `/api/img/${it.image}`, framed: /\.jpe?g$/i.test(it.image), price: it.shop?.price });
export const artPieces = (ids: ArtId[]): BoardPiece[] => ids.map((id) => ({ id, category: ART[id].category, name: ART[id].name, src: artUrl(id) }));

interface Props { pieces: BoardPiece[]; onPick?: (p: BoardPiece) => void; busy?: string; prices?: boolean; className?: string; label?: string }

export default function Board({ pieces, onPick, busy = "", prices, className = "", label }: Props) {
  const boxes = flatLay(pieces.map((p) => p.category));
  return (
    <div className={`board ${className}`} style={{ aspectRatio: BOARD_RATIO }} {...(onPick ? {} : { role: "img", "aria-label": label ?? pieces.map((p) => p.name).join("، ") })}>
      {pieces.map((p, i) => {
        const b = boxes[i], style = { left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` };
        const body = <><img className={p.framed ? "framed" : ""} src={p.src} alt="" loading={onPick ? undefined : "lazy"} />{prices && p.price && <span className="price">{p.price} جنيه</span>}</>;
        return onPick
          ? <button key={p.category} className="lay" aria-label={`غيّر ${p.name}`} aria-busy={busy === p.id} disabled={!!busy} onClick={() => onPick(p)} style={style}>{body}</button>
          : <span key={p.category} className="lay" style={style}>{body}</span>;
      })}
    </div>
  );
}
