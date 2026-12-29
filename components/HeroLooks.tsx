"use client";
import { useState } from "react";
import Board from "./Board";
import { useCountry, useLang } from "./Lang";
import { LOOKS, weddingMenFor } from "@/lib/art";
import { DEFAULT_CTX } from "@/lib/i18n";

export default function HeroLooks() {
  const { t, lang } = useLang(), country = useCountry() ?? DEFAULT_CTX.country, [at, setAt] = useState(0);
  const tabs = [
    [t("زفاف", "Wedding"), LOOKS.weddingWomen, weddingMenFor(country)], [t("عمل", "Work"), LOOKS.workWomen, LOOKS.workMen],
    [t("خروج", "Night out"), LOOKS.outingWomen, LOOKS.outingMen], [t("عزاء", "Funeral"), lang === "ar" ? LOOKS.condolenceWomen : LOOKS.funeralWomen, LOOKS.condolenceMen],
  ] as const;
  const [, women, men] = tabs[at];
  return (
    <div className="heroLooks">
      <div className="chips"><b>{t("إلى أين؟", "Going to")}</b>{tabs.map(([name], i) => <button key={name} className={`chip ${i === at ? "on" : ""}`} aria-pressed={i === at} onClick={() => setAt(i)}>{name}</button>)}</div>
      <div className="pairBoards"><Board art={women} /><Board art={men} /></div>
    </div>
  );
}
