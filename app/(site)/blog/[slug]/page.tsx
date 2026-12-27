import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PostCard from "@/components/PostCard";
import { formatDate, getPost, getPosts, relatedPosts, renderPost, summary } from "@/lib/blog";
import { absoluteUrl, jsonLd, SITE_NAME, SITE_NAME_AR } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

// كل المقالات بتتبني وقت الـ build، وأي لينك تاني 404
export const dynamicParams = false;
export const generateStaticParams = () => getPosts().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: { absolute: post.title },
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article", locale: "ar_EG", siteName: `${SITE_NAME} | ${SITE_NAME_AR}`, url, title: post.title, description: post.description,
      publishedTime: post.published, modifiedTime: post.updated, images: [{ url: post.cover, width: 1200, height: 630 }],
    },
  };
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const url = absoluteUrl(`/blog/${post.slug}`);
  const org = { "@type": "Organization", name: SITE_NAME, alternateName: SITE_NAME_AR, url: absoluteUrl("/"), logo: absoluteUrl("/icons/icon-512.png") };
  const crumbs = [["الرئيسية", "/"], ["المدونة", "/blog"], [post.title, `/blog/${post.slug}`]];
  const graph = [
    {
      "@type": "BlogPosting", headline: post.title, description: post.description, image: absoluteUrl(post.cover), url, mainEntityOfPage: url,
      datePublished: post.published, dateModified: post.updated, inLanguage: "ar", author: org, publisher: org,
    },
    { "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: absoluteUrl(href) })) },
  ];
  return (
    <>
    <article className="post reading">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@graph": graph })} />
      <nav className="muted" aria-label="مسار الصفحة"><a href="/">الرئيسية</a> / <a href="/blog">المدونة</a></nav>
      <h1>{post.title}</h1>
      <p className="muted">
        فريق ستايليستي، <time dateTime={post.updated}>{formatDate(post.updated)}</time>، {post.minutes === 1 ? "دقيقة" : post.minutes === 2 ? "دقيقتان" : `${post.minutes} دقائق`} قراءة
      </p>
      <div dangerouslySetInnerHTML={{ __html: renderPost(post.body) }} />
      <aside className="card">
        <h2>نسّق من دولابك</h2>
        <p>أضف قطع ملابسك إلى ستايليستي واختر المناسبة، وستحصل على ثلاثة أطقم مما تملكه بالفعل. ويمكنك أيضًا <a href="/alwan">معرفة ما يليق مع أي لون</a>، أو <a href="/check">تصوير قطعة قبل شرائها</a> لتعرف هل تناسب ملابسك.</p>
        <a className="btn" href="/start">أضف أول قطعة</a>
      </aside>
    </article>
    <section className="wrap related">
      <div className="sectionHead"><h2>مقالات قريبة من الموضوع</h2><a href="/blog">كل المقالات</a></div>
      <div className="three">{relatedPosts(post).map((p) => <PostCard key={p.slug} post={summary(p)} />)}</div>
    </section>
    </>
  );
}
