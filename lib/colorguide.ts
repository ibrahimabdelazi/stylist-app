// دليل الألوان لصفحة /alwan: كل لون، اللي يليق معاه، واللي محتاج حذر. الكلام بالفصحى لأنه بيظهر في جوجل زي المقالات.
import { COLOR_HEX } from "./colors";
import type { Text } from "./i18n";

export interface ColorGuide {
  id: string; // اللينك: /alwan#olive
  color: string;
  matches: string[]; // الأسهل الأول
  careful: Text;
  note: Text;
}

export const COLOR_GUIDE: ColorGuide[] = [
  { id: "white", color: "أبيض", matches: ["كحلي", "أسود", "بيج", "زيتي", "أزرق", "نبيتي", "وردي"], careful: { ar: "الأوف وايت بجوار الأبيض الناصع، لأنه يبدو مائلًا إلى الصفرة.", en: "Off-white next to bright white, because it can look yellowish." }, note: { ar: "يليق مع كل الألوان، ويحتاج إلى قطعة غامقة تحدد الطقم.", en: "Goes with every color, but needs one darker piece to give the outfit shape." } },
  { id: "black", color: "أسود", matches: ["أبيض", "رمادي", "بيج", "نبيتي", "فضي", "ذهبي", "وردي"], careful: { ar: "الكحلي الغامق والبني الغامق، لأن الفرق بينهما وبين الأسود لا يظهر بوضوح.", en: "Very dark navy and dark brown, because the difference barely shows." }, note: { ar: "يناسب المساء. اجعل الحذاء أو الحقيبة باللون الأسود أيضًا حتى يكتمل الطقم.", en: "Good for evenings. Repeat black in the shoes or bag to finish the outfit." } },
  { id: "gray", color: "رمادي", matches: ["أبيض", "كحلي", "أسود", "وردي", "سماوي", "نبيتي", "بنفسجي"], careful: { ar: "البيج القريب منه في الدرجة، لأن اللونين معًا يبدوان باهتين.", en: "Beige of a similar depth, because both end up looking dull." }, note: { ar: "الرصاصي الفاتح للنهار، والغامق للعمل والمناسبات.", en: "Light gray for daytime, charcoal for work and formal occasions." } },
  { id: "navy", color: "كحلي", matches: ["أبيض", "سماوي", "بيج", "رمادي", "نبيتي", "وردي", "بني"], careful: { ar: "الأسود، إلا إذا فصلت بينهما قطعة فاتحة.", en: "Black, unless a light piece sits between them." }, note: { ar: "أخف من الأسود في النهار، والحذاء البني هو الأسهل معه.", en: "Softer than black in daylight. Brown shoes are the easiest match." } },
  { id: "beige", color: "بيج", matches: ["أبيض", "كحلي", "أسود", "زيتي", "بني", "نبيتي", "سماوي"], careful: { ar: "بيج آخر بالدرجة نفسها، لأنه يجعل الطقم مسطحًا.", en: "Another beige in the same shade, because the outfit looks flat." }, note: { ar: "اختر فوقه لونًا أغمق أو أفتح منه بوضوح.", en: "Wear something clearly darker or lighter on top." } },
  { id: "brown", color: "بني", matches: ["بيج", "أبيض", "سماوي", "زيتي", "كحلي", "وردي", "برتقالي"], careful: { ar: "الأسود مع البني الغامق. البني الفاتح والجملي أسهل مع الأسود.", en: "Black with dark brown. Tan and camel are easier with black." }, note: { ar: "البني والجملي يناسبان الخريف والشتاء، ومعهما الإكسسوار الذهبي.", en: "Brown and camel suit autumn and winter, with gold accessories." } },
  { id: "blue", color: "أزرق", matches: ["أبيض", "بيج", "رمادي", "بني", "كحلي", "أصفر"], careful: { ar: "الأخضر الصريح بالقوة نفسها.", en: "Strong green of the same intensity." }, note: { ar: "الجينز الأزرق أهدأ من الأزرق الصريح، ويليق مع كل الألوان تقريبًا.", en: "Denim is calmer than bright blue and goes with almost everything." } },
  { id: "sky", color: "سماوي", matches: ["كحلي", "أبيض", "رمادي", "بيج", "بني", "وردي"], careful: { ar: "الألوان الفاقعة مثل الأحمر والبرتقالي، لأنها تغطي عليه.", en: "Very bright colors such as red and orange, because they overpower it." }, note: { ar: "البيبي بلو أسهل ألوان القمصان بعد الأبيض.", en: "The easiest shirt color after white." } },
  { id: "green", color: "أخضر", matches: ["أبيض", "بيج", "كحلي", "بني", "أسود", "ذهبي"], careful: { ar: "الأحمر الصريح والأزرق الصريح.", en: "Bright red and bright blue." }, note: { ar: "قطعة خضراء واحدة تكفي، وبقية الطقم بألوان هادئة.", en: "One green piece is enough. Keep the rest quiet." } },
  { id: "olive", color: "زيتي", matches: ["أبيض", "بيج", "أسود", "بني", "رمادي", "نبيتي", "سماوي"], careful: { ar: "الأخضر الصريح، والكحلي الغامق في المساء.", en: "Bright green, and dark navy in the evening." }, note: { ar: "تعامل معه كأنه لون محايد. الغامق منه يحتاج إلى قطعة فاتحة فوقه.", en: "Treat it as a neutral. Dark olive needs a lighter piece on top." } },
  { id: "red", color: "أحمر", matches: ["أبيض", "أسود", "كحلي", "رمادي", "بيج"], careful: { ar: "الوردي والبرتقالي والأخضر بالدرجة القوية نفسها.", en: "Pink, orange and green of the same strength." }, note: { ar: "كلما صغرت القطعة الحمراء كان التنسيق أسهل.", en: "The smaller the red piece, the easier the outfit." } },
  { id: "burgundy", color: "نبيتي", matches: ["بيج", "كحلي", "رمادي", "أبيض", "أسود", "وردي", "زيتي"], careful: { ar: "الأحمر الصريح، لأن القرب بين اللونين يبدو غير مقصود.", en: "Bright red, because the near match looks accidental." }, note: { ar: "النبيتي أو البرغندي لون شتوي يناسب المناسبات، ومعه الذهبي.", en: "A winter color that suits occasions, with gold." } },
  { id: "pink", color: "وردي", matches: ["رمادي", "كحلي", "أبيض", "بيج", "نبيتي", "بني"], careful: { ar: "الأحمر والبرتقالي الفاقع.", en: "Red and bright orange." }, note: { ar: "الوردي الهادئ يليق مع الألوان الغامقة، والفوشيا يحتاج إلى أسود أو أبيض.", en: "Soft pink goes with dark colors. Fuchsia needs black or white." } },
  { id: "purple", color: "بنفسجي", matches: ["أبيض", "رمادي", "أسود", "كحلي", "بيج", "فضي"], careful: { ar: "الأصفر الصريح.", en: "Bright yellow." }, note: { ar: "الموف والليلكي أسهل في النهار، والبنفسجي الغامق أنسب للمساء.", en: "Lilac and mauve are easier by day, deep purple in the evening." } },
  { id: "yellow", color: "أصفر", matches: ["كحلي", "أبيض", "رمادي", "أزرق", "بني"], careful: { ar: "البنفسجي الصريح.", en: "Bright purple." }, note: { ar: "المستردة في الشتاء، والأصفر الفاتح في الصيف.", en: "Mustard in winter, pale yellow in summer." } },
  { id: "orange", color: "برتقالي", matches: ["كحلي", "أبيض", "بيج", "بني", "أسود"], careful: { ar: "الأحمر والوردي.", en: "Red and pink." }, note: { ar: "الدرجة الطوبية منه أهدأ وأسهل في اللبس اليومي.", en: "Terracotta is calmer and easier to wear every day." } },
  { id: "gold", color: "ذهبي", matches: ["أسود", "نبيتي", "أخضر", "كحلي", "أبيض", "بيج"], careful: { ar: "الفضي في الطقم نفسه.", en: "Silver in the same outfit." }, note: { ar: "اجعله في الحذاء أو الإكسسوار، واختر بقية القطع سادة.", en: "Keep it to shoes or accessories, with plain pieces around it." } },
  { id: "silver", color: "فضي", matches: ["أسود", "رمادي", "كحلي", "أبيض", "سماوي", "بنفسجي"], careful: { ar: "الذهبي في الطقم نفسه.", en: "Gold in the same outfit." }, note: { ar: "يليق مع الألوان الباردة مثل الكحلي والسماوي أكثر من البني.", en: "Goes with cool colors such as navy and light blue better than with brown." } },
];

export const swatches = COLOR_GUIDE.map((g) => ({ ...g, hex: COLOR_HEX[g.color] }));
