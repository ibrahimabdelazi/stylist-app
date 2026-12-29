import type { NextConfig } from "next";
// أسماء الملفات دي بتتغير لو محتواها اتغير، فالموبايل ينزّلها مرة واحدة بس
const forever = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
const config: NextConfig = {
  // الصفحات محتاجة تعرف وقت الـ build إن الموقع من غير بيانات تجريبية (HAS_SAMPLES في lib/site.ts)
  env: { NEXT_PUBLIC_NO_SAMPLE: process.env.STYLIST_NO_SAMPLE ? "1" : "" },
  headers: async () => [{ source: "/models/:file*", headers: forever }],
};
export default config;
