import type { MetadataRoute } from "next";
import { getPosts, translations } from "@/lib/blog";
import { LANGS, to, type Lang } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // كل صفحة ومعاها نسختها باللغة التانية
  const entry = (lang: Lang, paths: Partial<Record<Lang, string>>, lastModified?: string) => {
    const languages = Object.fromEntries(LANGS.filter((l) => paths[l]).map((l) => [l, absoluteUrl(to(l, paths[l]!))]));
    return { url: absoluteUrl(to(lang, paths[lang]!)), ...(lastModified && { lastModified }), alternates: { languages } };
  };
  return LANGS.flatMap((lang) => {
    const posts = getPosts(lang), latest = posts.map((p) => p.updated).sort().at(-1), both = (p: string) => ({ ar: p, en: p });
    return [
      entry(lang, both("/")), entry(lang, both("/shops")), entry(lang, both("/alwan")), entry(lang, both("/blog"), latest),
      ...posts.map((p) => { const { ar, en } = translations(p, lang); return entry(lang, { ar: ar && `/blog/${ar}`, en: en && `/blog/${en}` }, p.updated); }),
    ];
  });
}
