// صف أطقم مصغّرة بيتسحب بالعرض
import Board, { toPiece } from "./Board";
import type { Item } from "@/lib/types";

export default function Looks({ looks }: { looks: Array<{ title: string; items: Item[]; href?: string }> }) {
  return (
    <ul className="scroller looks" tabIndex={0} aria-label="أطقم">
      {looks.map((l, i) => {
        const body = <><Board pieces={l.items.map(toPiece)} /><span>{l.title}</span></>;
        return <li key={i}>{l.href ? <a className="look" href={l.href}>{body}</a> : <div className="look">{body}</div>}</li>;
      })}
    </ul>
  );
}
