// مقالات المدونة: كل مقال ملف Markdown، واسم الملف هو اللينك. العربي في content/blog والإنجليزي في content/blog/en.
import fs from "node:fs";
import path from "node:path";
import { Marked } from "marked";
import { LOOKS, type ArtId } from "./art";
import { COLOR_FAMILIES, COLOR_HEX, colorName } from "./colors";
import { siteLang, to, tr, type Lang, type SiteLang } from "./i18n";
import { garmentShape } from "./svg";
import { CATEGORY_NAME, type Category } from "./types";

const DIR: Record<SiteLang, string> = { ar: path.join(process.cwd(), "content", "blog"), en: path.join(process.cwd(), "content", "blog", "en") };
const COVERS: Record<SiteLang, string> = { ar: "/blog", en: "/blog/en" };

export interface Post {
  slug: string;
  title: string;
  description: string;
  published: string; // YYYY-MM-DD
  updated: string;
  cover: string;
  tag: string; // تصنيف قصير بيظهر على الكارت
  look: ArtId[]; // الطقم المرسوم على الكارت، اسمه من LOOKS في lib/art.ts
  minutes: number;
  translation?: string; // لينك نفس المقال باللغة التانية. مكتوب في المقال الإنجليزي بس
  body: string; // Markdown
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function colorHex(name: string): string {
  const hex = COLOR_HEX[COLOR_FAMILIES.find((c) => colorName(c, "en") === name) ?? name];
  if (!hex) throw new Error(`لون مش معروف في المقال: "${name}"`);
  return hex;
}

// ```outfit: سطر عنوان اختياري، وبعده "النوع | اللون | الاسم" لكل قطعة
function outfitHtml(text: string): string {
  let caption = "";
  const pieces: string[] = [];
  for (const line of text.trim().split("\n")) {
    const parts = line.split("|").map((p) => p.trim());
    if (parts.length === 1) { caption = parts[0]; continue; }
    const [category, color, name] = parts;
    if (!(category in CATEGORY_NAME) || !name) throw new Error(`سطر طقم غلط: "${line}"`);
    pieces.push(`<li><svg viewBox="20 20 160 160" aria-hidden="true">${garmentShape(category as Category, colorHex(color))}</svg><span>${escapeHtml(name)}</span></li>`);
  }
  return `<figure class="postOutfit">${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}<ul>${pieces.join("")}</ul></figure>`;
}

// ```palette: "اللون الأساسي | ألوان تمشي معاه | ملحوظة"
function paletteHtml(text: string, lang: Lang): string {
  const swatch = (c: string) => `<span class="swatch"><i style="background:${colorHex(c)}"></i>${escapeHtml(c)}</span>`;
  const rows = text.trim().split("\n").map((line) => {
    const [main, matches, note] = line.split("|").map((p) => p.trim());
    if (!main || !matches || !note) throw new Error(`سطر ألوان غلط: "${line}"`);
    return `<tr><th scope="row">${swatch(main)}</th><td>${matches.split(/[،,]/).map((c) => swatch(c.trim())).join("")}</td><td>${escapeHtml(note)}</td></tr>`;
  });
  const t = tr(lang);
  return `<div class="tableWrap"><table class="palette"><thead><tr><th scope="col">${t("اللون", "Color")}</th><th scope="col">${t("ألوان تناسبه", "Goes with")}</th><th scope="col">${t("ملاحظة", "Notes")}</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
}

const markdown = (page: Lang) => new Marked({
  renderer: {
    code({ text, lang }) {
      if (lang === "outfit") return outfitHtml(text);
      if (lang === "palette") return paletteHtml(text, page);
      return false;
    },
    link({ href, tokens }) {
      const external = /^https?:/.test(href);
      return `<a href="${escapeHtml(href.startsWith("/") ? to(page, href) : href)}"${external ? ' rel="noopener"' : ""}>${this.parser.parseInline(tokens)}</a>`;
    },
  },
  hooks: {
    postprocess: (html) => html.replace(/<table>/g, '<div class="tableWrap"><table>').replace(/<\/table>\n/g, "</table></div>\n"),
  },
});

const MD = { ar: markdown("ar"), en: markdown("en") };
export const renderPost = (body: string, lang: Lang = "ar"): string => MD[siteLang(lang)].parse(body, { async: false });

function parse(slug: string, raw: string, lang: Lang): Post {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw.replace(/\r\n/g, "\n"));
  if (!m) throw new Error(`${slug}: ناقص بيانات المقال اللي بين ---`);
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const key of ["title", "description", "published"]) if (!meta[key]) throw new Error(`${slug}: ناقص ${key}`);
  if (meta.look && !(meta.look in LOOKS)) throw new Error(`${slug}: طقم مش معروف "${meta.look}"`);
  const cover = `${COVERS[siteLang(lang)]}/${slug}.png`;
  return {
    slug,
    title: meta.title,
    description: meta.description,
    published: meta.published,
    updated: meta.updated || meta.published,
    cover: fs.existsSync(path.join(process.cwd(), "public", cover)) ? cover : `${COVERS[siteLang(lang)]}/default.png`,
    tag: meta.tag || tr(lang)("مقالات", "Articles"),
    translation: meta.translation,
    look: LOOKS[(meta.look || "workMen") as keyof typeof LOOKS],
    minutes: Math.max(1, Math.round(m[2].split(/\s+/).length / 200)),
    body: m[2],
  };
}

/** كل المقالات، الأحدث الأول. */
export function getPosts(lang: Lang = "ar"): Post[] {
  return fs.readdirSync(DIR[siteLang(lang)])
    .filter((f) => f.endsWith(".md"))
    .map((f) => parse(f.slice(0, -3), fs.readFileSync(path.join(DIR[siteLang(lang)], f), "utf8"), lang))
    .sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));
}

const outbound = (p: Post) => new Set([...p.body.matchAll(/\]\(\/blog\/([a-z0-9-]+)/g)].map((m) => m[1]));

/** مقالات قريبة من المقال ومش موجودة جوه نصه: نفس التصنيف الأول، وبعده اللي بينهم لينكات مشتركة. */
export function relatedPosts(post: Post, lang: Lang = "ar", count = 3): Post[] {
  const mine = outbound(post);
  const score = (p: Post) => { const theirs = outbound(p); return (p.tag === post.tag ? 3 : 0) + (theirs.has(post.slug) ? 2 : 0) + [...theirs].filter((s) => mine.has(s)).length; };
  return getPosts(lang).filter((p) => p.slug !== post.slug && !mine.has(p.slug)).map((p) => ({ p, s: score(p) })).sort((a, b) => b.s - a.s).slice(0, count).map(({ p }) => p);
}

export const getPost = (slug: string, lang: Lang = "ar"): Post | undefined => getPosts(lang).find((p) => p.slug === slug);

/** لينك المقال في كل لغة موجود فيها. */
export function translations({ slug, translation }: Post, lang: Lang): Partial<Record<SiteLang, string>> {
  const other = lang === "en" ? translation : getPosts("en").find((p) => p.translation === slug)?.slug;
  return lang === "en" ? { ar: other, en: slug } : { ar: slug, en: other };
}

/** اللي محتاجه كارت المقال بس، من غير نص المقال. */
export const summary = ({ slug, title, description, tag, look }: Post) => ({ slug, title, description, tag, look });

export const formatDate = (iso: string, lang: Lang = "ar") =>
  new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
