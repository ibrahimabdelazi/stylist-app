"use client";
// صف أطقم مصغّرة بيتسحب بالعرض
import Board, { toPiece } from "./Board";
import { A, useLang } from "./Lang";
import type { Item } from "@/lib/types";

export default function Looks({ looks }: { looks: Array<{ title: string; items: Item[]; href?: string }> }) {
  const { t } = useLang();
  return (
    <ul className="scroller looks" tabIndex={0} aria-label={t("أطقم", "Outfits")}>
      {looks.map((l, i) => {
        const body = <><Board pieces={l.items.map(toPiece)} /><span>{l.title}</span></>;
        return <li key={i}>{l.href ? <A className="look" href={l.href}>{body}</A> : <div className="look">{body}</div>}</li>;
      })}
    </ul>
  );
}
