// قطعة بأي لون لمقالات المدونة وأداة الألوان: صورة قطعة بيضاء بنلوّنها بالـ CSS
import { COLOR_HEX } from "./colors";
import type { Category } from "./types";

// الشكل بيتحدد من اسم القطعة، ولو مفيش كلمة معروفة بناخد شكل النوع
const SHAPES: Record<Category, [words: RegExp, shape: string][]> = {
  top: [[/تيشيرت|t-shirt/i, "tee"], [/بولو|polo/i, "polo"], [/بلوفر|هودي|سويتشيرت|sweat|jumper/i, "knit"], [/بلوزة|blouse|tunic/i, "blouse"]],
  bottom: [[/^تنورة|^جيبة|skirt$/i, "skirt"]],
  dress: [[/عباية|قفطان|دراعة|abaya|caftan/i, "abaya"]],
  outer: [[/عباية|abaya/i, "abaya"], [/معطف|بالطو|كارديجان|كيمونو|coat|long/i, "coat"]],
  shoes: [[/كعب|heel/i, "heel"], [/كوتشي|رياضي|sneaker/i, "sneaker"]],
  accessory: [],
};

const tint = (fill: string, src: string, cls = "") => `<span class="tint ${cls}" aria-hidden="true"><i style="background-color:${fill};--g:url(${src})"></i></span>`;

export function garmentShape(category: Category, fill: string, name = ""): string {
  // الدهبي لون معدن، فالتلوين بيطلعه أصفر، والجينز ليه قماشه. الاتنين صورهم جاهزة
  if (category === "shoes" && fill === COLOR_HEX["ذهبي"] && !/مسطح|flat/i.test(name)) return tint("#fff", "/samples/heel-gold.webp", "small");
  if (category === "bottom" && fill === COLOR_HEX["أزرق"] && /جينز|jeans/i.test(name)) return tint("#fff", "/samples/jeans-blue.webp");
  const shape = SHAPES[category].find(([words]) => words.test(name))?.[1] ?? category;
  return tint(fill, `/shapes/${shape}.webp`);
}
