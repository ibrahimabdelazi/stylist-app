"use client";
// الدولاب: هدوم متعلقة على شماعات، وجزم وإكسسوارات على رف
import { useState } from "react";
import { A, useLang } from "./Lang";
import { COLOR_HEX, colorName } from "@/lib/colors";
import { isCutout } from "@/lib/cutout";
import { bySection, colorsOf, filterItems, LEVELS, pieceCount, type Filter } from "@/lib/wardrobe";
import type { Item } from "@/lib/types";

export default function Closet({ items }: { items: Array<Item & { idle?: boolean }> }) {
  const { t, lang } = useLang(), [filter, setFilter] = useState<Filter>({ level: "all", color: null });
  const shown = filterItems(items, filter);

  return (
    <>
      <div className="scroller chipsRow">
        {LEVELS.map((l) => {
          const n = filterItems(items, { ...filter, level: l.id }).length;
          return <button key={l.id} className={`chip ${filter.level === l.id ? "on" : ""}`} aria-pressed={filter.level === l.id} onClick={() => setFilter({ ...filter, level: l.id })}>{t(l.name)} ({n})</button>;
        })}
        {items.some((i) => i.idle) && <button className={`chip ${filter.idle ? "on" : ""}`} aria-pressed={!!filter.idle} onClick={() => setFilter({ ...filter, idle: !filter.idle })}>{t("لم ألبسها منذ شهر", "Not worn for a month", "بقالي شهر ملبستهاش")}</button>}
      </div>
      <div className="scroller chipsRow">
        {colorsOf(items).map((c) => (
          <button key={c} className={`chip dot ${filter.color === c ? "on" : ""}`} aria-pressed={filter.color === c} onClick={() => setFilter({ ...filter, color: filter.color === c ? null : c })}>
            <i style={{ background: COLOR_HEX[c] }} />{colorName(c, lang)}
          </button>
        ))}
      </div>

      {!shown.length && <p className="muted">{t("لا توجد قطع بهذا الاختيار.", "Nothing matches.", "مفيش قطع بالاختيار ده.")} <button className="link" onClick={() => setFilter({ level: "all", color: null })}>{t("عرض الكل", "Show all", "اعرض الكل")}</button></p>}
      {bySection(shown).map((s) => (
        <section key={s.category} aria-label={t(s.title)}>
          <div className="sectionHead"><h2>{t(s.title)}</h2><span className="muted">{pieceCount(s.items.length, lang)}</span></div>
          <div className={`scroller ${s.hang} ${s.category}`}>
            <ul>
              {s.items.map((it) => (
                <li key={it.id}>
                  <A className="hung" href={`/wardrobe/${it.id}`} aria-label={it.name}>
                    {s.hang === "rail" && <svg className="hook" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 7a4.5 4.5 0 1 1 6.5 4c-1.5.8-2 1.7-2 3.5V24" /></svg>}
                    <img className={isCutout(it.image) ? "" : "framed"} src={`/api/img/${it.image}`} alt="" loading="lazy" />
                  </A>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </>
  );
}
