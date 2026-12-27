// المناسبات وقواعد كل مناسبة. القايمة بتختلف حسب البلد، والقواعد نفسها ثابتة.
import { DEFAULT_CTX, tr, type Ctx, type Lang, type Text } from "./i18n";
import { isArab } from "./countries";

type Rule = Partial<Pick<Occasion, "minFormality" | "maxFormality" | "needsOuterPreferred">>;
export interface Detail { name: string; title: string; rule?: Rule }

export interface Occasion {
  id: string;
  name: string;
  minFormality: number;
  maxFormality: number;
  darkOnly?: boolean; // زي العزاء
  avoidColors?: string[];
  needsOuterPreferred?: boolean; // لو فيه جاكت/بليزر مناسب يبقى أحسن
  noWhiteDress?: boolean; // الفستان الأبيض للعروسة
  question: string; // سؤال واحد بيظبط الرسمية. أول إجابة هي القواعد الأساسية
  details: Detail[];
  lang: Lang; // لغة الأسامي والأسباب
  country: string;
}

type Raw = Omit<Occasion, "name" | "question" | "details" | "lang" | "country"> & { name: Text; question: Text; details: Array<{ name: Text; title: Text; rule?: Rule }> };
const x = (ar: string, en: string): Text => ({ ar, en });

const ALL: Raw[] = [
  { id: "wedding", name: x("زفاف", "Wedding"), minFormality: 4, maxFormality: 5, needsOuterPreferred: true, noWhiteDress: true,
    question: x("أين الزفاف؟", "Where is the wedding?"), details: [
      { name: x("قاعة مغلقة", "Indoor venue"), title: x("زفاف في قاعة", "Indoor wedding") },
      { name: x("مكان مفتوح", "Outdoors"), title: x("زفاف في مكان مفتوح", "Outdoor wedding"), rule: { minFormality: 3, needsOuterPreferred: false } }] },
  { id: "engagement", name: x("خطوبة", "Engagement party"), minFormality: 3, maxFormality: 5, noWhiteDress: true,
    question: x("أين الخطوبة؟", "Where is the party?"), details: [
      { name: x("في البيت", "At home"), title: x("خطوبة في البيت", "Engagement party at home") },
      { name: x("في قاعة", "At a venue"), title: x("خطوبة في قاعة", "Engagement party at a venue"), rule: { minFormality: 4, needsOuterPreferred: true } }] },
  { id: "nikah", name: x("عقد قران", "Nikah ceremony"), minFormality: 3, maxFormality: 5, noWhiteDress: true,
    question: x("أين عقد القران؟", "Where is the ceremony?"), details: [
      { name: x("في المسجد", "At the mosque"), title: x("عقد قران في المسجد", "Nikah at the mosque"), rule: { maxFormality: 4 } },
      { name: x("في قاعة أو بيت", "At a venue or home"), title: x("عقد قران وحفل", "Nikah and party"), rule: { needsOuterPreferred: true } }] },
  { id: "work", name: x("عمل", "Work"), minFormality: 3, maxFormality: 4,
    question: x("كيف سيكون يومك؟", "What kind of day is it?"), details: [
      { name: x("يوم عادي", "Regular day"), title: x("يوم عمل عادي", "Regular work day") },
      { name: x("اجتماع مهم", "Big meeting"), title: x("اجتماع مهم", "Big meeting"), rule: { minFormality: 4, maxFormality: 5, needsOuterPreferred: true } }] },
  { id: "interview", name: x("مقابلة عمل", "Job interview"), minFormality: 4, maxFormality: 5, needsOuterPreferred: true,
    question: x("ما نوع الشركة؟", "What kind of company?"), details: [
      { name: x("رسمية", "Corporate"), title: x("مقابلة في شركة رسمية", "Corporate interview") },
      { name: x("ناشئة أو إبداعية", "Startup or creative"), title: x("مقابلة في شركة ناشئة", "Startup interview"), rule: { minFormality: 3, maxFormality: 4, needsOuterPreferred: false } }] },
  { id: "condolence", name: x("عزاء", "Funeral"), minFormality: 3, maxFormality: 5, darkOnly: true, avoidColors: ["أحمر", "وردي", "أصفر", "برتقالي", "ذهبي"],
    question: x("أين العزاء؟", "Where is it?"), details: [
      { name: x("قاعة أو مسجد", "Service or venue"), title: x("عزاء", "Funeral service") },
      { name: x("في البيت", "Visiting at home"), title: x("عزاء في البيت", "Condolence visit"), rule: { minFormality: 2, maxFormality: 4 } }] },
  { id: "eid", name: x("العيد", "Eid"), minFormality: 2, maxFormality: 4,
    question: x("ما خطتك في العيد؟", "What are you doing for Eid?"), details: [
      { name: x("الصلاة والزيارات", "Prayer and visits"), title: x("صلاة العيد والزيارات", "Eid prayer and visits") },
      { name: x("خروج مع الأصدقاء", "Out with friends"), title: x("خروج في العيد", "Eid outing"), rule: { minFormality: 1, maxFormality: 3 } }] },
  { id: "friday", name: x("صلاة الجمعة أو زيارة عائلية", "Friday prayer or family visit"), minFormality: 2, maxFormality: 4,
    question: x("إلى أين بالتحديد؟", "Which one?"), details: [
      { name: x("زيارة عائلية", "Family visit"), title: x("زيارة عائلية", "Family visit") },
      { name: x("صلاة الجمعة", "Friday prayer"), title: x("صلاة الجمعة", "Friday prayer"), rule: { maxFormality: 3 } }] },
  { id: "date", name: x("عشاء في الخارج", "Date night"), minFormality: 2, maxFormality: 4,
    question: x("ما نوع المكان؟", "What kind of place?"), details: [
      { name: x("مطعم عادي", "Casual spot"), title: x("عشاء في مطعم", "Casual date") },
      { name: x("مطعم راقٍ", "Smart restaurant"), title: x("عشاء في مطعم راقٍ", "Dinner at a smart restaurant"), rule: { minFormality: 3, maxFormality: 5 } }] },
  { id: "outing", name: x("خروج مع الأصدقاء", "Out with friends"), minFormality: 1, maxFormality: 3,
    question: x("متى ستخرج؟", "When?"), details: [
      { name: x("في النهار", "Daytime"), title: x("خروج في النهار", "Daytime outing") },
      { name: x("في المساء", "Evening"), title: x("خروج في المساء", "Evening out"), rule: { minFormality: 2, maxFormality: 4 } }] },
  { id: "visit", name: x("زيارة عائلية", "Family visit"), minFormality: 2, maxFormality: 4,
    question: x("ما نوع الزيارة؟", "What's the occasion?"), details: [
      { name: x("زيارة عادية", "Just a visit"), title: x("زيارة عائلية", "Family visit") },
      { name: x("غداء أو احتفال", "Celebration"), title: x("احتفال عائلي", "Family celebration"), rule: { minFormality: 3 } }] },
  { id: "university", name: x("جامعة", "University"), minFormality: 1, maxFormality: 3,
    question: x("ماذا لديك اليوم؟", "What's on today?"), details: [
      { name: x("محاضرات", "Lectures"), title: x("يوم جامعي", "Day on campus") },
      { name: x("مناقشة أو عرض", "Presentation"), title: x("مناقشة في الجامعة", "University presentation"), rule: { minFormality: 3, maxFormality: 4 } }] },
];

const ARAB_LIST = ["wedding", "nikah", "engagement", "work", "interview", "condolence", "eid", "friday", "outing", "university"];
const WORLD_LIST = ["work", "interview", "wedding", "date", "outing", "visit", "condolence", "university", "eid"];

// عقد القران ليه اسم مختلف في كل بلد
const NIKAH: Array<[string[], string]> = [[["EG", "SD", "JO", "PS", "SY", "LB"], "كتب كتاب"], [["SA", "KW", "QA", "BH", "OM", "AE", "YE"], "ملكة"]];

type Where = Pick<Ctx, "lang" | "country">;
const localize = (raw: Raw, { lang, country }: Where): Occasion => {
  const t = tr(lang), local = raw.id === "nikah" && NIKAH.find(([list]) => list.includes(country))?.[1];
  const r = local ? { ...raw, name: { ...raw.name, ar: local } } : raw;
  return { ...r, lang, country, name: t(r.name), question: t(r.question), details: r.details.map((d) => ({ name: t(d.name), title: t(d.title), rule: d.rule })) };
};

/** المناسبات اللي بتظهر في البلد ده. */
export const occasionsFor = (w: Where): Occasion[] =>
  (isArab(w.country) ? ARAB_LIST : WORLD_LIST).map((id) => localize(ALL.find((o) => o.id === id)!, w));
export const OCCASIONS = occasionsFor(DEFAULT_CTX);
export const isOccasion = (id: unknown): id is string => ALL.some((o) => o.id === id);

/** detail: رقم إجابة السؤال. من غيره بتشتغل القواعد الأساسية. أي مناسبة معروفة بترجع، حتى لو مش في قايمة البلد (زي طقم محفوظ من قبل السفر). */
export function getOccasion(id: string, detail: unknown = 0, w: Where = DEFAULT_CTX): Occasion | undefined {
  const raw = ALL.find((o) => o.id === id), o = raw && localize(raw, w);
  return o && { ...o, ...o.details[Number(detail)]?.rule };
}
export const occasionTitle = (id: string, detail: unknown = 0, w: Where = DEFAULT_CTX) => getOccasion(id, 0, w)?.details[Number(detail)]?.title ?? "";
