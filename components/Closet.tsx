"use client";
// الدولاب: هدوم متعلقة على شماعات، وجزم وإكسسوارات على رف
import { useState } from "react";
import { COLOR_HEX } from "@/lib/colors";
import { isCutout } from "@/lib/cutout";
import { bySection, colorsOf, filterItems, LEVELS, pieceCount, type Filter } from "@/lib/wardrobe";
import type { Item } from "@/lib/types";

export default function Closet({ items }: { items: Array<Item & { idle?: boolean }> }) {
  const [filter, setFilter] = useState<Filter>({ level: "all", color: null });
  const shown = filterItems(items, filter);

  return (
    <>
      <div className="scroller chipsRow">
        {LEVELS.map((l) => {
          const n = filterItems(items, { ...filter, level: l.id }).length;
          return <button key={l.id} className={`chip ${filter.level === l.id ? "on" : ""}`} aria-pressed={filter.level === l.id} onClick={() => setFilter({ ...filter, level: l.id })}>{l.name} ({n})</button>;
        })}
        {items.some((i) => i.idle) && <button className={`chip ${filter.idle ? "on" : ""}`} aria-pressed={!!filter.idle} onClick={() => setFilter({ ...filter, idle: !filter.idle })}>ملبستوش من شهر</button>}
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
                  <a className="hung" href={`/wardrobe/${it.id}`} aria-label={it.name}>
                    {s.hang === "rail" && <svg className="hook" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 7a4.5 4.5 0 1 1 6.5 4c-1.5.8-2 1.7-2 3.5V24" /></svg>}
                    <img className={isCutout(it.image) ? "" : "framed"} src={`/api/img/${it.image}`} alt="" loading="lazy" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </>
  );
}
