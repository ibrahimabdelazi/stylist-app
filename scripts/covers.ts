// أغلفة المقالات (1200×630) من عنوان المقال وأول طقم فيه. محتاج Playwright متسطب على الجهاز، مش من مكتبات الموقع.
// npx tsx scripts/covers.ts            كل الأغلفة
// npx tsx scripts/covers.ts اسم-الملف  غلاف مقال واحد
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { artUrl, type ArtId } from "../lib/art";
import { getPosts, renderPost } from "../lib/blog";
import { tr, type SiteLang } from "../lib/i18n";

const only = process.argv[2], pub = path.resolve("public");
const need = createRequire(path.resolve("package.json"));
const { chromium } = need(fs.existsSync("node_modules/playwright") ? "playwright" : path.join(execSync("npm root -g").toString().trim(), "playwright"));
const mod = (p: string) => path.resolve("node_modules", p);
const css = fs.readFileSync("app/globals.css", "utf8").match(/\.tint[^\n]*\n[^\n]*/)![0];
const face = (family: string, file: string, weight: string, range = "") => `@font-face{font-family:"${family}";src:url(http://cover${mod(file)});font-weight:${weight};${range}}`;
const fonts = face("Hanken", "@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2", "100 900", "unicode-range:U+0-24F,U+2000-206F")
  + face("Plex", "@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2", "600");

const page = (lang: SiteLang, title: string, pieces: string[]) => `<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><style>${fonts}${css}
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;display:flex;background:#fff;color:#111313;font-family:Hanken,Plex}
.t{flex:1;padding:72px 64px;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start}
h1{margin:0;font-weight:600;font-size:${title.length > 55 ? 46 : 54}px;line-height:1.36;text-wrap:balance}.t img{height:62px}
.p{width:560px;background:#F3F4F4;padding:36px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:20px}
.p>*{min-height:0;min-width:0;height:100%;margin:0}.p i,.p img{width:100%;height:100%;aspect-ratio:auto!important;object-fit:contain}.p.two{grid-template-rows:1fr}.p.three>:first-child{grid-row:span 2}</style>
<div class="t"><h1>${title}</h1><img src="/brand/stylisti-lockup.svg"></div><div class="p ${["", "", "two", "three"][pieces.length] ?? ""}">${pieces.join("")}</div></html>`;

const art = (ids: ArtId[]) => ids.slice(0, 4).map((id) => `<img src="${artUrl(id)}">`);
const jobs: [file: string, html: string][] = [];
for (const lang of ["ar", "en"] as const) {
  const dir = lang === "ar" ? "blog" : "blog/en", t = tr(lang);
  for (const p of getPosts(lang)) {
    const outfit = /<figure class="postOutfit">[\s\S]*?<\/figure>/.exec(renderPost(p.body, lang))?.[0] ?? "";
    const pieces = (outfit.match(/<span class="tint"[\s\S]*?<\/i><\/span>/g) ?? []).slice(0, 4);
    jobs.push([`${dir}/${p.slug}`, page(lang, p.title, pieces.length > 1 ? pieces : art(p.look))]);
  }
  jobs.push([`${dir}/default`, page(lang, t("مدونة ستايليستي: كيف تنسّق ملابسك", "Stylisti blog: how to put outfits together"), art(["blazer-navy", "shirt-white", "chino-beige", "loafer-brown"]))]);
  jobs.push([`${dir}/alwan`, page(lang, t("أداة تنسيق الألوان: أي لون يليق مع لونك؟", "Color matching tool: what goes with your color?"), art(["knit-burg", "trouser-gray", "shirt-sky", "chino-olive"]))]);
}

const todo = jobs.filter(([f]) => !only || path.basename(f) === only);
const browser = await chromium.launch();
await Promise.all([0, 1, 2].map(async (n) => {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  let html = "";
  await tab.route("http://cover/**", (r: any) => {
    const p = decodeURIComponent(new URL(r.request().url()).pathname);
    return p === "/" ? r.fulfill({ contentType: "text/html; charset=utf-8", body: "<!doctype html>" + html }) : r.fulfill({ path: p.startsWith(path.resolve("node_modules")) ? p : path.join(pub, p) });
  });
  for (const [file, body] of todo.filter((_, i) => i % 3 === n)) {
    html = body;
    await tab.goto("http://cover/", { waitUntil: "networkidle" });
    await tab.evaluate("document.fonts.ready");
    await tab.screenshot({ path: path.join(pub, `${file}.png`) });
  }
}));
await browser.close();
console.log(`${todo.length} غلاف`);
