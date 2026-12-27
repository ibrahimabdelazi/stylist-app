// فحص المقالات والسيو: بيتشغل على كل ملف في content/blog وcontent/blog/en، فأي مقال جديد بيتفحص لوحده.
import fs from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getPosts, renderPost, translations } from "../lib/blog";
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
      const internal = [...html.matchAll(/href="(\/[^"]+)"/g)].map((m) => m[1].replace(to(lang, "/blog/"), ""));
      expect(internal.length).toBeGreaterThanOrEqual(2);
      for (const s of internal) { expect(slugs.has(s), s).toBe(true); expect(s).not.toBe(p.slug); }
    });
  }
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
