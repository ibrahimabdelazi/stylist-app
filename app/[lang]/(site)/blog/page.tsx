import BlogList from "@/components/BlogList";
import Board from "@/components/Board";
import { A } from "@/components/Lang";
import { getPosts, summary } from "@/lib/blog";
import { tr, type Lang } from "@/lib/i18n";
import { siteMeta } from "@/lib/site";

export const generateMetadata = siteMeta("/blog",
  { ar: "مدونة ستايليستي: تنسيق الملابس لكل مناسبة", en: "Stylisti blog: what to wear, for every occasion" },
  { ar: "مقالات عملية عن تنسيق الملابس للرجال والنساء: الألوان، وملابس الأفراح ومقابلات العمل والعزاء، والقطع الأساسية في الدولاب.", en: "Practical guides for men and women: matching colors, Arab weddings, Eid, job interviews, funerals and the basics worth owning." }, true);

export default async function Blog({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang, t = tr(lang), posts = getPosts(lang).map(summary), first = posts.find((p) => p.tag === "فرح" || p.tag === "Weddings") ?? posts[0];
  return (
    <div className="wrap blogPage">
      <h1>{t("مدونة ستايليستي", "The Stylisti blog")}</h1>
      <p className="lead">{t("أدلة عملية تساعدك على اختيار ملابسك بحسب المناسبة، بالاعتماد على ما لديك في الدولاب أولًا.", "Practical guides to dressing for the occasion, starting with what you already own.")}</p>
      <article className="feature">
        <Board art={first.look} label="" />
        <div><h2><A href={`/blog/${first.slug}`}>{first.title}</A></h2><p>{first.description}</p><A className="btn secondary auto" href="/style">{t("جرّبها على دولابك", "Try it on your wardrobe")}</A></div>
      </article>
      <BlogList posts={posts} />
    </div>
  );
}
