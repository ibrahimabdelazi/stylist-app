// الطقم مفرود زي ما بتفرده على السرير: كل قطعة في مكانها ومفيش قطعة مغطية التانية
import { BOARD_RATIO, flatLay } from "@/lib/flatlay";
import { isCutout } from "@/lib/cutout";
import type { Item } from "@/lib/types";

interface Props<T extends Item> { items: T[]; onSwap: (piece: T) => void; swapping: string }

export default function FlatLay<T extends Item>({ items, onSwap, swapping }: Props<T>) {
  const boxes = flatLay(items.map((i) => i.category));
  return (
    <div className="board" style={{ aspectRatio: BOARD_RATIO }}>
      {items.map((it, i) => {
        const b = boxes[i];
        return (
          <button key={it.category} className="lay" aria-label={`غيّر ${it.name}`} aria-busy={swapping === it.id} disabled={!!swapping} onClick={() => onSwap(it)}
            style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}>
            <img className={isCutout(it.image) ? "" : "framed"} src={`/api/img/${it.image}`} alt="" />
            {it.shop && <span className="price">{it.shop.price} جنيه</span>}
          </button>
        );
      })}
    </div>
  );
}
