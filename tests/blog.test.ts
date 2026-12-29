// فحص المقالات والسيو: بيتشغل على كل ملف في content/blog وcontent/blog/en، فأي مقال جديد بيتفحص لوحده.
import fs from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getPosts, relatedPosts, renderPost, translations } from "../lib/blog";
import { COLOR_GUIDE } from "../lib/colorguide";
import { COLOR_FAMILIES, COLOR_HEX, pairScore } from "../lib/colors";
import { LANGS, to } from "../lib/i18n";
import { isIndexable, siteUrl } from "../lib/site";
import robots from "../app/robots";
import sitemap from "../app/sitemap";

const posts = getPosts();
const BANNED = [/زبون|زبائن|زباين/, /الإجابة المختصرة/, /تعرض صفحة/];

afterEach(() => vi.unstubAllEnvs());

for (const lang of LANGS) describe(`المقالات: ${lang}`, () => {
  const posts = getPosts(lang), slugs = new Set(posts.map((p) => p.slug));
  it("العناوين والأوصاف مش مكررة", () => {
    expect(new Set(posts.map((p) => p.title)).size).toBe(posts.length);
    expect(new Set(posts.map((p) => p.description)).size).toBe(posts.length);
  });

  it("كل مقال فيه مقال تاني بيشاور عليه، والمقالات القريبة مش مكررة", () => {
    const linked = new Set(posts.flatMap((p) => [...p.body.matchAll(/\]\(\/blog\/([a-z0-9-]+)/g)].map((m) => m[1])));
    for (const p of posts) {
      expect(linked.has(p.slug), p.slug).toBe(true);
      const near = relatedPosts(p, lang);
      expect(new Set(near.map((r) => r.slug)).size).toBe(3);
      for (const r of near) expect(r.slug !== p.slug && !p.body.includes(`/blog/${r.slug})`), r.slug).toBe(true);
    }
  });

  for (const p of posts) {
    it(p.slug, () => {
      expect(p.slug).toMatch(/^[a-z0-9-]+$/);
      expect(p.title.length).toBeLessThanOrEqual(60);
      expect(p.description.length).toBeGreaterThanOrEqual(80);
      expect(p.description.length).toBeLessThanOrEqual(160);
      expect(p.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.updated >= p.published).toBe(true);
      expect(fs.existsSync(`public${p.cover}`)).toBe(true);
      expect(p.body).not.toMatch(/^# /m); // الـ H1 هو العنوان بس
      for (const re of BANNED) expect(`${p.title} ${p.description} ${p.body}`).not.toMatch(re);

      const html = renderPost(p.body, lang); // بيوقع لو فيه لون أو طقم مكتوب غلط
      expect(html).not.toContain("<pre>");
      const internal = [...html.matchAll(/href="(\/[^"]+)"/g)].map((m) => m[1]).filter((h) => !["/alwan", "/check", "/style"].includes(h.split("#")[0].replace(/^\/en/, ""))).map((h) => h.replace(to(lang, "/blog/"), ""));
      expect(internal.length).toBeGreaterThanOrEqual(2);
      for (const s of internal) { expect(slugs.has(s), s).toBe(true); expect(s).not.toBe(p.slug); }
    });
  }
});

describe("أداة الألوان", () => {
  it("كل لون موجود مرة، وألوانه معروفة ومش متضاربة مع قواعد التطبيق", () => {
    expect(COLOR_GUIDE.map((g) => g.color).sort()).toEqual(COLOR_FAMILIES.filter((c) => c !== "متعدد").sort());
    expect(new Set(COLOR_GUIDE.map((g) => g.id)).size).toBe(COLOR_GUIDE.length);
    for (const g of COLOR_GUIDE) {
      expect(new Set(g.matches).size, g.color).toBe(g.matches.length);
      for (const c of g.matches) expect(c !== g.color && c in COLOR_HEX && pairScore(g.color, c) > 0, `${g.color} + ${c}`).toBe(true);
    }
  });

  it("المقالات بتفتح الأداة على لون موجود", () => {
    for (const p of [...posts, ...getPosts("en")]) for (const [, id] of p.body.matchAll(/\(\/alwan#(\w+)\)/g)) expect(COLOR_GUIDE.some((g) => g.id === id), id).toBe(true);
  });
});

it("المقال الإنجليزي من غير عربي، ومربوط بمقال عربي موجود", () => {
  const ar = getPosts("ar"), linked = getPosts("en").filter((p) => p.translation);
  for (const p of getPosts("en")) expect(`${p.title} ${p.description} ${p.body}`, p.slug).not.toMatch(/[\u0600-\u06ff]/);
  expect(linked.length).toBeGreaterThan(0);
  for (const p of linked) {
    const twin = ar.find((x) => x.slug === p.translation)!;
    expect(twin, p.slug).toBeDefined();
    expect(translations(twin, "ar")).toEqual({ ar: twin.slug, en: p.slug });
    expect(translations(p, "en")).toEqual({ ar: twin.slug, en: p.slug });
  }
});

describe("الظهور في جوجل", () => {
  it("مقفول لحد ما الدومين يتحدد", () => {
    vi.stubEnv("SITE_URL", "");
    expect(isIndexable()).toBe(false);
    expect(robots().sitemap).toBeUndefined();
  });

  it("بيتفتح مع الدومين، وبيفضل مقفول في المعاينة", () => {
    vi.stubEnv("SITE_URL", "https://example.com/");
    expect(isIndexable()).toBe(true);
    expect(siteUrl()).toBe("https://example.com");
    expect(robots().sitemap).toBe("https://example.com/sitemap.xml");
    expect(sitemap().map((e) => e.url)).toEqual(expect.arrayContaining(posts.map((p) => `https://example.com/blog/${p.slug}`)));
    expect(sitemap().map((e) => e.url)).toEqual(expect.arrayContaining(getPosts("en").map((p) => `https://example.com/en/blog/${p.slug}`)));
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(isIndexable()).toBe(false);
  });
});
