// المناسبات المحلية وقواعد كل مناسبة
export interface Occasion {
  id: string;
  name: string;
  minFormality: number;
  maxFormality: number;
  darkOnly?: boolean; // زي العزاء
  avoidColors?: string[];
  needsOuterPreferred?: boolean; // لو فيه جاكت/بليزر مناسب يبقى أحسن
}

export const OCCASIONS: Occasion[] = [
  { id: "wedding", name: "فرح", minFormality: 4, maxFormality: 5, needsOuterPreferred: true },
  { id: "engagement", name: "خطوبة", minFormality: 3, maxFormality: 5 },
  { id: "work", name: "شغل", minFormality: 3, maxFormality: 4 },
  { id: "condolence", name: "عزاء", minFormality: 3, maxFormality: 5, darkOnly: true, avoidColors: ["أحمر", "وردي", "أصفر", "برتقالي", "ذهبي"] },
  { id: "friday", name: "صلاة الجمعة / زيارة عائلية", minFormality: 2, maxFormality: 4 },
  { id: "outing", name: "خروجة مع الصحاب", minFormality: 1, maxFormality: 3 },
  { id: "university", name: "جامعة", minFormality: 1, maxFormality: 3 },
];

export const getOccasion = (id: string) => OCCASIONS.find((o) => o.id === id);
