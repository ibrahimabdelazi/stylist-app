import type { Metadata } from "next";
import BlogList from "@/components/BlogList";
import Board, { artPieces } from "@/components/Board";
import { getPosts, summary } from "@/lib/blog";

const title = "مدونة ستايليستي: تنسيق الملابس لكل مناسبة";
const description = "مقالات عملية عن تنسيق الملابس للرجال والنساء والمحجبات: الألوان، وملابس الأفراح ومقابلات العمل والعزاء، والقطع الأساسية في الدولاب.";

// ترتيب التصنيفات في الصفحة. أي تصنيف جديد بيظهر في الآخر.
const TAGS = ["رمضان والعيد", "الخليج", "فرح", "خطوبة", "مناسبات", "عمل ودراسة", "حجاب وعباية", "قطعة واحدة", "ألوان", "أساسيات", "مواسم", "سفر"];
const rank = (tag: string) => (TAGS.indexOf(tag) + 1 || TAGS.length + 1);

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/blog" },
  openGraph: { title, description, url: "/blog", locale: "ar_EG", type: "website", images: ["/blog/default.png"] },
};

export default function Blog() {
  const posts = getPosts().map(summary).sort((a, b) => rank(a.tag) - rank(b.tag)), first = posts.find((p) => p.tag === "فرح") ?? posts[0];
  return (
    <div className="wrap blogPage">
      <h1>مدونة ستايليستي</h1>
      <p className="lead">أدلة عملية تساعدك على اختيار ملابسك بحسب المناسبة، بالاعتماد على ما لديك في الدولاب أولًا. وإذا كان سؤالك عن لون بعينه، فابدأ من <a href="/alwan">أداة تنسيق الألوان</a>.</p>
      <article className="feature">
        <Board pieces={artPieces(first.look)} label="" />
        <div><h2><a href={`/blog/${first.slug}`}>{first.title}</a></h2><p>{first.description}</p><a className="btn secondary auto" href="/style">جرّبها على دولابك</a></div>
      </article>
      <BlogList posts={posts} />
    </div>
  );
}
