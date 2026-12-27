import type { MetadataRoute } from "next";
import { absoluteUrl, isIndexable } from "@/lib/site";

// الصفحات نفسها فيها noindex لحد ما SITE_URL يتحدد. مش بنقفلها هنا، لأن جوجل لازم يفتح الصفحة عشان يشوف الـ noindex.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, ...(isIndexable() ? { sitemap: absoluteUrl("/sitemap.xml") } : {}) };
}
