"use client";
// خانات بيانات القطعة، مشتركة بين إضافة قطعة، وكذا قطعة، و"أشتريها ولا لأ؟"
import { COLOR_FAMILIES } from "@/lib/colors";
import { CATEGORY_AR } from "@/lib/types";

const FORMALITY = ["", "كاجوال جدًا", "كاجوال", "سمارت كاجوال", "رسمي", "رسمي جدًا"];

export interface PieceValues { name: string; category: string; color: string; formality: number; gender: string }

export default function PieceFields({ value: d, onChange: set }: { value: PieceValues; onChange: (k: keyof PieceValues, v: string | number) => void }) {
  return (
    <>
      <label>اسم القطعة
        <input value={d.name} onChange={(e) => set("name", e.target.value)} placeholder="مثلًا: قميص أبيض كلاسيك" />
      </label>
      <label>النوع
        <select value={d.category} onChange={(e) => set("category", e.target.value)}>
          {Object.entries(CATEGORY_AR).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label>اللون
        <select value={d.color} onChange={(e) => set("color", e.target.value)}>
          {COLOR_FAMILIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>الرسمية
        <select value={d.formality} onChange={(e) => set("formality", Number(e.target.value))}>
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{FORMALITY[n]}</option>)}
        </select>
      </label>
      <label>لمين
        <select value={d.gender} onChange={(e) => set("gender", e.target.value)}>
          <option value="men">رجالي</option><option value="women">حريمي</option><option value="unisex">الاتنين</option>
        </select>
      </label>
    </>
  );
}
