import BlogList from "@/components/BlogList";
import Board from "@/components/Board";
import { A } from "@/components/Lang";
import { getPosts, summary } from "@/lib/blog";
import { tr, type Lang } from "@/lib/i18n";
import { siteMeta } from "@/lib/site";

// ترتيب التصنيفات في الصفحة. أي تصنيف جديد بيظهر في الآخر.
const TAGS = ["رمضان والعيد", "الخليج", "فرح", "خطوبة", "مناسبات", "عمل ودراسة", "حجاب وعباية", "قطعة واحدة", "ألوان", "أساسيات", "مواسم", "سفر", "Ramadan and Eid", "Weddings", "Travel", "Hijab and abaya", "Work", "Colors", "Condolences", "Basics", "One piece"];
const rank = (tag: string) => (TAGS.indexOf(tag) + 1 || TAGS.length + 1);

export const generateMetadata = siteMeta("/blog",
  { ar: "مدونة ستايليستي: تنسيق الملابس لكل مناسبة", en: "Stylisti blog: what to wear, for every occasion", eg: "مدونة ستايليستي: تنسيق اللبس لكل مناسبة" },
  { ar: "مقالات عملية عن تنسيق الملابس للرجال والنساء والمحجبات: الألوان، وملابس الأفراح ومقابلات العمل والعزاء، والقطع الأساسية في الدولاب.", en: "Practical guides for men and women: matching colors, Arab weddings, Eid, hijab outfits and what to pack for Egypt, Dubai and Morocco.", eg: "مقالات عملية عن تنسيق اللبس للرجالة والستات والمحجبات: الألوان، ولبس الأفراح ومقابلات الشغل والعزاء، والقطع الأساسية في الدولاب." }, true);

export default async function Blog({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang, t = tr(lang), posts = getPosts(lang).map(summary).sort((a, b) => rank(a.tag) - rank(b.tag)), first = posts.find((p) => p.tag === "فرح" || p.tag === "Weddings") ?? posts[0];
  return (
    <div className="wrap blogPage">
      <h1>{t("مدونة ستايليستي", "The Stylisti blog")}</h1>
      <p className="lead">{t("مقالات تساعدك على اختيار ملابسك لكل مناسبة، من دولابك أولًا.", "Practical guides to dressing for the occasion, starting with what you already own.", "مقالات بتساعدك تختار لبسك لكل مناسبة، من اللي عندك في الدولاب الأول.")} {t("وإذا كان سؤالك عن لون معين، فابدأ من", "If your question is about one color, start with the", "ولو سؤالك عن لون معين، ابدأ من")} <A href="/alwan">{t("أداة تنسيق الألوان", "color matching tool")}</A>.</p>
      <article className="feature">
        <Board art={first.look} label="" />
        <div><h2><A href={`/blog/${first.slug}`}>{first.title}</A></h2><p>{first.description}</p><A className="btn secondary auto" href="/style">{t("جرّبها على دولابك", "Try it on your wardrobe")}</A></div>
      </article>
      <BlogList posts={posts} />
    </div>
  );
}
