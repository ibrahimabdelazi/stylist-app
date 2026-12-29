"use client";
// الدولاب لسه فاضي: طقم كامل كمثال وتحته زرار الإضافة. الصور من lib/art.ts، ومش بتتحفظ في دولاب العميل.
import { useEffect, useState } from "react";
import { A, useLang } from "./Lang";
import Board from "./Board";
import { LOOKS } from "@/lib/art";
import { getJson } from "@/lib/client";

const EXAMPLE = { men: LOOKS.outingMen, women: LOOKS.outingWomen, unisex: LOOKS.dressCodes };

export default function ExampleOutfit({ onAdd }: { onAdd?: () => void }) {
  const { t } = useLang(), [gender, setGender] = useState<keyof typeof EXAMPLE | null>(null);
  useEffect(() => { getJson("/api/me").then((r) => setGender(r.gender in EXAMPLE ? r.gender : "unisex")); }, []);
  const add = t("أضف أول قطعة", "Add your first piece", "ضيف أول قطعة");
  return (
    <section className="hero" aria-label={t("طقم مثال", "Example outfit")}>
      <span className="tag dark">{t("مثال", "Example")}</span>
      <Board art={gender ? EXAMPLE[gender] : []} />
      {onAdd ? <button className="btn" onClick={onAdd}>{add}</button> : <A className="btn" href="/wardrobe?add">{add}</A>}
    </section>
  );
}
