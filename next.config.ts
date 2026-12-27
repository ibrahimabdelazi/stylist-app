import type { NextConfig } from "next";
// أسماء الملفات دي بتتغير لو محتواها اتغير، فالموبايل ينزّلها مرة واحدة بس
const forever = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
const config: NextConfig = {
  headers: async () => [{ source: "/models/:file*", headers: forever }],
};
export default config;
