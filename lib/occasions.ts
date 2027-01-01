// المناسبات وقواعد كل مناسبة. القايمة بتختلف حسب البلد، والقواعد نفسها ثابتة.
import { DEFAULT_CTX, tr, type Ctx, type Lang, type Text } from "./i18n";
import { isArab } from "./countries";

type Rule = Partial<Pick<Occasion, "minFormality" | "maxFormality" | "needsOuterPreferred">>;
export interface Detail { name: string; title: string; rule?: Rule }

export interface Occasion {
  id: string;
  name: string;
  title?: string; // المناسبة بتفاصيلها، زي "فرح في قاعة"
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
const x = (ar: string, en: string, eg?: string): Text => ({ ar, en, eg });

const ALL: Raw[] = [
  { id: "wedding", name: x("زفاف", "Wedding", "فرح"), minFormality: 4, maxFormality: 5, needsOuterPreferred: true, noWhiteDress: true,
    question: x("أين الزفاف؟", "Where is the wedding?", "الفرح فين؟"), details: [
      { name: x("قاعة", "Indoor venue"), title: x("زفاف في قاعة", "Indoor wedding", "فرح في قاعة") },
      { name: x("مكان مفتوح", "Outdoors"), title: x("زفاف في مكان مفتوح", "Outdoor wedding", "فرح في مكان مفتوح"), rule: { minFormality: 3, needsOuterPreferred: false } }] },
  { id: "engagement", name: x("خطوبة", "Engagement party"), minFormality: 3, maxFormality: 5, noWhiteDress: true,
    question: x("أين الخطوبة؟", "Where is the party?", "الخطوبة فين؟"), details: [
      { name: x("في البيت", "At home"), title: x("خطوبة في البيت", "Engagement party at home") },
      { name: x("في قاعة", "At a venue"), title: x("خطوبة في قاعة", "Engagement party at a venue"), rule: { minFormality: 4, needsOuterPreferred: true } }] },
  { id: "nikah", name: x("عقد قران", "Nikah ceremony", "كتب كتاب"), minFormality: 3, maxFormality: 5, noWhiteDress: true,
    question: x("أين عقد القران؟", "Where is the ceremony?", "كتب الكتاب فين؟"), details: [
      { name: x("في المسجد", "At the mosque", "في الجامع"), title: x("عقد قران في المسجد", "Nikah at the mosque", "كتب كتاب في الجامع"), rule: { maxFormality: 4 } },
      { name: x("في قاعة أو بيت", "At a venue or home"), title: x("عقد قران وحفل", "Nikah and party", "كتب كتاب وحفلة"), rule: { needsOuterPreferred: true } }] },
  { id: "work", name: x("عمل", "Work", "شغل"), minFormality: 3, maxFormality: 4,
    question: x("كيف سيكون يومك؟", "What kind of day is it?", "يومك هيكون عامل إزاي؟"), details: [
      { name: x("يوم عادي", "Regular day"), title: x("يوم عمل عادي", "Regular work day", "يوم شغل عادي") },
      { name: x("اجتماع مهم", "Big meeting"), title: x("اجتماع مهم", "Big meeting"), rule: { minFormality: 4, maxFormality: 5, needsOuterPreferred: true } }] },
  { id: "interview", name: x("مقابلة عمل", "Job interview", "مقابلة شغل"), minFormality: 4, maxFormality: 5, needsOuterPreferred: true,
    question: x("ما نوع الشركة؟", "What kind of company?", "الشركة نوعها إيه؟"), details: [
      { name: x("رسمية", "Corporate"), title: x("مقابلة في شركة رسمية", "Corporate interview") },
      { name: x("ناشئة أو إبداعية", "Startup or creative"), title: x("مقابلة في شركة ناشئة", "Startup interview"), rule: { minFormality: 3, maxFormality: 4, needsOuterPreferred: false } }] },
  { id: "condolence", name: x("عزاء", "Funeral"), minFormality: 3, maxFormality: 5, darkOnly: true, avoidColors: ["أحمر", "وردي", "أصفر", "برتقالي", "ذهبي"],
    question: x("أين العزاء؟", "Where is it?", "العزاء فين؟"), details: [
      { name: x("قاعة أو مسجد", "Service or venue", "قاعة أو جامع"), title: x("عزاء", "Funeral service") },
      { name: x("في البيت", "Visiting at home"), title: x("عزاء في البيت", "Condolence visit"), rule: { minFormality: 2, maxFormality: 4 } }] },
  { id: "eid", name: x("العيد", "Eid"), minFormality: 2, maxFormality: 4,
    question: x("ماذا ستفعل في العيد؟", "What are you doing for Eid?", "هتعمل إيه في العيد؟"), details: [
      { name: x("الصلاة والزيارات", "Prayer and visits"), title: x("صلاة العيد والزيارات", "Eid prayer and visits") },
      { name: x("خروج مع الأصدقاء", "Out with friends", "خروجة مع الأصحاب"), title: x("خروج في العيد", "Eid outing", "خروجة العيد"), rule: { minFormality: 1, maxFormality: 3 } }] },
  { id: "friday", name: x("صلاة الجمعة أو زيارة عائلية", "Friday prayer or family visit", "صلاة الجمعة أو زيارة عيلة"), minFormality: 2, maxFormality: 4,
    question: x("أي واحدة منهما؟", "Which one?", "أنهي واحدة فيهم؟"), details: [
      { name: x("زيارة عائلية", "Family visit", "زيارة عيلة"), title: x("زيارة عائلية", "Family visit", "زيارة عيلة") },
      { name: x("صلاة الجمعة", "Friday prayer"), title: x("صلاة الجمعة", "Friday prayer"), rule: { maxFormality: 3 } }] },
  { id: "date", name: x("عشاء في مطعم", "Date night", "عشا بره"), minFormality: 2, maxFormality: 4,
    question: x("ما نوع المكان؟", "What kind of place?", "المكان نوعه إيه؟"), details: [
      { name: x("مطعم عادي", "Casual spot"), title: x("عشاء في مطعم", "Casual date", "عشا في مطعم") },
      { name: x("مطعم فاخر", "Smart restaurant", "مطعم شيك"), title: x("عشاء في مطعم فاخر", "Dinner at a smart restaurant", "عشا في مطعم شيك"), rule: { minFormality: 3, maxFormality: 5 } }] },
  { id: "outing", name: x("خروج مع الأصدقاء", "Out with friends", "خروجة مع الأصحاب"), minFormality: 1, maxFormality: 3,
    question: x("متى ستخرج؟", "When?", "هتخرج إمتى؟"), details: [
      { name: x("في النهار", "Daytime", "بالنهار"), title: x("خروج في النهار", "Daytime outing", "خروجة بالنهار") },
      { name: x("في المساء", "Evening", "بليل"), title: x("خروج في المساء", "Evening out", "خروجة بليل"), rule: { minFormality: 2, maxFormality: 4 } }] },
  { id: "visit", name: x("زيارة عائلية", "Family visit", "زيارة عيلة"), minFormality: 2, maxFormality: 4,
    question: x("ما نوع الزيارة؟", "What's the occasion?", "الزيارة نوعها إيه؟"), details: [
      { name: x("زيارة عادية", "Just a visit"), title: x("زيارة عائلية", "Family visit", "زيارة عيلة") },
      { name: x("غداء أو احتفال", "Celebration", "غدا أو احتفال"), title: x("احتفال عائلي", "Family celebration", "احتفال مع العيلة"), rule: { minFormality: 3 } }] },
  { id: "university", name: x("جامعة", "University"), minFormality: 1, maxFormality: 3,
    question: x("ماذا عندك اليوم؟", "What's on today?", "عندك إيه النهارده؟"), details: [
      { name: x("محاضرات", "Lectures"), title: x("يوم في الجامعة", "Day on campus") },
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
  const d = o?.details[Number(detail)];
  return o && { ...o, title: d?.title, ...d?.rule };
}
export const occasionTitle = (id: string, detail: unknown = 0, w: Where = DEFAULT_CTX) => getOccasion(id, 0, w)?.details[Number(detail)]?.title ?? "";
