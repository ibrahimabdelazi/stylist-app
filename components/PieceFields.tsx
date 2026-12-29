"use client";
// خانات بيانات القطعة، مشتركة بين إضافة قطعة، وكذا قطعة، و"أشتريها ولا لأ؟"
import { useLang } from "./Lang";
import { COLOR_FAMILIES, colorName } from "@/lib/colors";
import type { Text } from "@/lib/i18n";
import { CATEGORY_NAME } from "@/lib/types";

const FORMALITY: Text[] = [{ ar: "", en: "" }, { ar: "كاجوال جدًا", en: "Very casual" }, { ar: "كاجوال", en: "Casual" }, { ar: "سمارت كاجوال", en: "Smart casual" }, { ar: "رسمي", en: "Formal" }, { ar: "رسمي جدًا", en: "Very formal" }];

export interface PieceValues { name: string; category: string; color: string; formality: number; gender: string }

export default function PieceFields({ value: d, onChange: set }: { value: PieceValues; onChange: (k: keyof PieceValues, v: string | number) => void }) {
  const { t, lang } = useLang();
  return (
    <>
      <label>{t("اسم القطعة", "Name")}
        <input value={d.name} onChange={(e) => set("name", e.target.value)} placeholder={t("مثلًا: قميص أبيض رسمي", "e.g. White classic shirt", "مثلًا: قميص أبيض كلاسيك")} />
      </label>
      <label>{t("النوع", "Type")}
        <select value={d.category} onChange={(e) => set("category", e.target.value)}>
          {Object.entries(CATEGORY_NAME).map(([k, v]) => <option key={k} value={k}>{t(v)}</option>)}
        </select>
      </label>
      <label>{t("اللون", "Color")}
        <select value={d.color} onChange={(e) => set("color", e.target.value)}>
          {COLOR_FAMILIES.map((c) => <option key={c} value={c}>{colorName(c, lang)}</option>)}
        </select>
      </label>
      <label>{t("درجة الرسمية", "How dressy", "رسمية قد إيه؟")}
        <select value={d.formality} onChange={(e) => set("formality", Number(e.target.value))}>
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{t(FORMALITY[n])}</option>)}
        </select>
      </label>
      <label>{t("لمن", "For", "لمين")}
        <select value={d.gender} onChange={(e) => set("gender", e.target.value)}>
          <option value="men">{t("رجال", "Men", "رجالي")}</option><option value="women">{t("نساء", "Women", "حريمي")}</option><option value="unisex">{t("الجميع", "Everyone", "الكل")}</option>
        </select>
      </label>
    </>
  );
}
