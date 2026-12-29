"use client";
import { useState } from "react";
import Board from "./Board";
import { useCountry, useLang } from "./Lang";
import { LOOKS, weddingMenFor } from "@/lib/art";
import { DEFAULT_CTX } from "@/lib/i18n";

export default function HeroLooks() {
  const { t, lang } = useLang(), country = useCountry() ?? DEFAULT_CTX.country, [at, setAt] = useState(0);
  const tabs = [
    [t("زفاف", "Wedding", "فرح"), LOOKS.weddingWomen, weddingMenFor(country)], [t("عمل", "Work", "شغل"), LOOKS.workWomen, LOOKS.workMen],
    [t("خروج", "Night out", "خروجة"), LOOKS.outingWomen, LOOKS.outingMen], [t("عزاء", "Funeral"), lang !== "en" ? LOOKS.condolenceWomen : LOOKS.funeralWomen, LOOKS.condolenceMen],
  ] as const;
  const [, women, men] = tabs[at];
  return (
    <div className="heroLooks">
      <div className="chips"><b>{t("ما المناسبة؟", "Going to", "رايح فين؟")}</b>{tabs.map(([name], i) => <button key={name} className={`chip ${i === at ? "on" : ""}`} aria-pressed={i === at} onClick={() => setAt(i)}>{name}</button>)}</div>
      <div className="pairBoards"><Board art={women} /><Board art={men} /></div>
    </div>
  );
}
