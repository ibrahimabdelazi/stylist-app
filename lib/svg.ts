// قطعة بأي لون لمقالات المدونة وأداة الألوان: صورة قطعة بيضاء بنلوّنها بالـ CSS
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

export function garmentShape(category: Category, fill: string, name = ""): string {
  const shape = SHAPES[category].find(([words]) => words.test(name))?.[1] ?? category;
  return `<span class="tint" aria-hidden="true"><i style="background-color:${fill};--g:url(/shapes/${shape}.webp)"></i></span>`;
}
