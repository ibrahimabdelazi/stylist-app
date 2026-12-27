"use client";
// الدولاب: هدوم متعلقة على شماعات، وجزم وإكسسوارات على رف
import { useRef, useState } from "react";
import { COLOR_HEX } from "@/lib/colors";
import { isCutout } from "@/lib/cutout";
import { bySection, colorsOf, filterItems, LEVELS, pieceCount, SECTIONS, type Filter } from "@/lib/wardrobe";
import type { Item } from "@/lib/types";

export default function Closet({ items, onDelete }: { items: Item[]; onDelete: (id: string) => Promise<void> }) {
  const [filter, setFilter] = useState<Filter>({ level: "all", color: null });
  const [open, setOpen] = useState<Item | null>(null); const [sure, setSure] = useState(false); const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = filterItems(items, filter);

  const show = (it: Item) => { setOpen(it); setSure(false); dialog.current?.showModal(); };
  async function remove() {
    if (!sure) return setSure(true);
    setBusy(true); await onDelete(open!.id); setBusy(false);
    dialog.current?.close();
  }

  return (
    <>
      <div className="scroller chipsRow">
        {LEVELS.map((l) => {
          const n = filterItems(items, { ...filter, level: l.id }).length;
          return <button key={l.id} className={`chip ${filter.level === l.id ? "on" : ""}`} aria-pressed={filter.level === l.id} onClick={() => setFilter({ ...filter, level: l.id })}>{l.name} ({n})</button>;
        })}
      </div>
      <div className="scroller chipsRow">
        {colorsOf(items).map((c) => (
          <button key={c} className={`chip dot ${filter.color === c ? "on" : ""}`} aria-pressed={filter.color === c} onClick={() => setFilter({ ...filter, color: filter.color === c ? null : c })}>
            <i style={{ background: COLOR_HEX[c] }} />{c}
          </button>
        ))}
      </div>

      {!shown.length && <p className="muted">مفيش قطع بالاختيار ده. <button className="link" onClick={() => setFilter({ level: "all", color: null })}>شوف الكل</button></p>}
      {bySection(shown).map((s) => (
        <section key={s.category} aria-label={s.title}>
          <div className="sectionHead"><h2>{s.title}</h2><span className="muted">{pieceCount(s.items.length)}</span></div>
          <div className={`scroller ${s.hang} ${s.category}`}>
            <ul>
              {s.items.map((it) => (
                <li key={it.id}>
                  <button className="hung" onClick={() => show(it)} aria-label={it.name}>
                    {s.hang === "rail" && <svg className="hook" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 7a4.5 4.5 0 1 1 6.5 4c-1.5.8-2 1.7-2 3.5V24" /></svg>}
                    <img className={isCutout(it.image) ? "" : "framed"} src={`/api/img/${it.image}`} alt="" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <dialog ref={dialog} className="sheet" aria-label={open?.name} onClose={() => setOpen(null)} onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}>
        {open && (
          <div className="sheetBody">
            <img className="thumb big" src={`/api/img/${open.image}`} alt="" />
            <h2>{open.name}</h2>
            <p className="muted">{SECTIONS.find((s) => s.category === open.category)!.title}، لون {open.color}، {LEVELS.find((l) => l.id !== "all" && open.formality >= l.min && open.formality <= l.max)!.name}.</p>
            <div className="row">
              <button className="btn" onClick={() => dialog.current?.close()}>تمام</button>
              <button className="btn secondary" onClick={remove} disabled={busy}>{sure ? "متأكد؟ امسحها" : "امسحها من الدولاب"}</button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
