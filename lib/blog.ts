// مقالات المدونة: كل مقال ملف Markdown في content/blog، واسم الملف هو اللينك.
import fs from "node:fs";
import path from "node:path";
import { Marked } from "marked";
import { COLOR_HEX } from "./colors";
import { garmentShape } from "./svg";
import { CATEGORY_AR, type Category } from "./types";

const DIR = path.join(process.cwd(), "content", "blog");
const FALLBACK_COVER = "/blog/default.png";

export interface Post {
  slug: string;
  title: string;
  description: string;
  published: string; // YYYY-MM-DD
  updated: string;
  cover: string;
  minutes: number;
  body: string; // Markdown
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function colorHex(name: string): string {
  const hex = COLOR_HEX[name];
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
    if (!(category in CATEGORY_AR) || !name) throw new Error(`سطر طقم غلط: "${line}"`);
    pieces.push(`<li><svg viewBox="20 20 160 160" aria-hidden="true">${garmentShape(category as Category, colorHex(color))}</svg><span>${escapeHtml(name)}</span></li>`);
  }
  return `<figure class="postOutfit">${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}<ul>${pieces.join("")}</ul></figure>`;
}

// ```palette: "اللون الأساسي | ألوان تمشي معاه | ملحوظة"
function paletteHtml(text: string): string {
  const swatch = (c: string) => `<span class="swatch"><i style="background:${colorHex(c)}"></i>${escapeHtml(c)}</span>`;
  const rows = text.trim().split("\n").map((line) => {
    const [main, matches, note] = line.split("|").map((p) => p.trim());
    if (!main || !matches || !note) throw new Error(`سطر ألوان غلط: "${line}"`);
    return `<tr><th scope="row">${swatch(main)}</th><td>${matches.split("،").map((c) => swatch(c.trim())).join("")}</td><td>${escapeHtml(note)}</td></tr>`;
  });
  return `<div class="tableWrap"><table class="palette"><thead><tr><th scope="col">اللون</th><th scope="col">ألوان تناسبه</th><th scope="col">ملاحظة</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
}

const md = new Marked({
  renderer: {
    code({ text, lang }) {
      if (lang === "outfit") return outfitHtml(text);
      if (lang === "palette") return paletteHtml(text);
      return false;
    },
    link({ href, tokens }) {
      const external = /^https?:/.test(href);
      return `<a href="${escapeHtml(href)}"${external ? ' rel="noopener"' : ""}>${this.parser.parseInline(tokens)}</a>`;
    },
  },
  hooks: {
    postprocess: (html) => html.replace(/<table>/g, '<div class="tableWrap"><table>').replace(/<\/table>\n/g, "</table></div>\n"),
  },
});

export const renderPost = (body: string): string => md.parse(body, { async: false });

function parse(slug: string, raw: string): Post {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw.replace(/\r\n/g, "\n"));
  if (!m) throw new Error(`${slug}: ناقص بيانات المقال اللي بين ---`);
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const key of ["title", "description", "published"]) if (!meta[key]) throw new Error(`${slug}: ناقص ${key}`);
  const cover = `/blog/${slug}.png`;
  return {
    slug,
    title: meta.title,
    description: meta.description,
    published: meta.published,
    updated: meta.updated || meta.published,
    cover: fs.existsSync(path.join(process.cwd(), "public", cover)) ? cover : FALLBACK_COVER,
    minutes: Math.max(1, Math.round(m[2].split(/\s+/).length / 200)),
    body: m[2],
  };
}

/** كل المقالات، الأحدث الأول. */
export function getPosts(): Post[] {
  return fs.readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parse(f.slice(0, -3), fs.readFileSync(path.join(DIR, f), "utf8")))
    .sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));
}

export const getPost = (slug: string): Post | undefined => getPosts().find((p) => p.slug === slug);

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
