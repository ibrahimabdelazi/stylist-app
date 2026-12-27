// المناسبات المحلية وقواعد كل مناسبة
export interface Detail { name: string; title: string; rule?: Partial<Pick<Occasion, "minFormality" | "maxFormality" | "needsOuterPreferred">> }

export interface Occasion {
  id: string;
  name: string;
  minFormality: number;
  maxFormality: number;
  darkOnly?: boolean; // زي العزاء
  avoidColors?: string[];
  needsOuterPreferred?: boolean; // لو فيه جاكت/بليزر مناسب يبقى أحسن
  question: string; // سؤال واحد بيظبط الرسمية. أول إجابة هي القواعد الأساسية
  details: Detail[];
}

export const OCCASIONS: Occasion[] = [
  { id: "wedding", name: "فرح", minFormality: 4, maxFormality: 5, needsOuterPreferred: true,
    question: "الفرح فين؟", details: [{ name: "قاعة مقفولة", title: "فرح في قاعة" }, { name: "مكان مفتوح", title: "فرح في مكان مفتوح", rule: { minFormality: 3, needsOuterPreferred: false } }] },
  { id: "engagement", name: "خطوبة", minFormality: 3, maxFormality: 5,
    question: "الخطوبة فين؟", details: [{ name: "في البيت", title: "خطوبة في البيت" }, { name: "في قاعة", title: "خطوبة في قاعة", rule: { minFormality: 4, needsOuterPreferred: true } }] },
  { id: "work", name: "شغل", minFormality: 3, maxFormality: 4,
    question: "يومك عامل إزاي؟", details: [{ name: "يوم عادي", title: "يوم شغل عادي" }, { name: "اجتماع مهم", title: "اجتماع مهم", rule: { minFormality: 4, maxFormality: 5, needsOuterPreferred: true } }] },
  { id: "condolence", name: "عزاء", minFormality: 3, maxFormality: 5, darkOnly: true, avoidColors: ["أحمر", "وردي", "أصفر", "برتقالي", "ذهبي"],
    question: "العزاء فين؟", details: [{ name: "قاعة أو جامع", title: "عزاء" }, { name: "في البيت", title: "عزاء في البيت", rule: { minFormality: 2, maxFormality: 4 } }] },
  { id: "friday", name: "صلاة الجمعة / زيارة عائلية", minFormality: 2, maxFormality: 4,
    question: "رايح فين بالظبط؟", details: [{ name: "زيارة عائلية", title: "زيارة عائلية" }, { name: "صلاة الجمعة", title: "صلاة الجمعة", rule: { maxFormality: 3 } }] },
  { id: "outing", name: "خروجة مع الصحاب", minFormality: 1, maxFormality: 3,
    question: "الخروجة إمتى؟", details: [{ name: "بالنهار", title: "خروجة بالنهار" }, { name: "بالليل", title: "خروجة بالليل", rule: { minFormality: 2, maxFormality: 4 } }] },
  { id: "university", name: "جامعة", minFormality: 1, maxFormality: 3,
    question: "عندك إيه النهارده؟", details: [{ name: "محاضرات", title: "يوم جامعة" }, { name: "مناقشة أو عرض", title: "مناقشة في الجامعة", rule: { minFormality: 3, maxFormality: 4 } }] },
];

/** detail: رقم إجابة السؤال. من غيره بتشتغل القواعد الأساسية. */
export function getOccasion(id: string, detail: unknown = 0): Occasion | undefined {
  const o = OCCASIONS.find((x) => x.id === id);
  return o && { ...o, ...o.details[Number(detail)]?.rule };
}

export const occasionTitle = (id: string, detail: unknown = 0) => OCCASIONS.find((x) => x.id === id)?.details[Number(detail)]?.title ?? "";
