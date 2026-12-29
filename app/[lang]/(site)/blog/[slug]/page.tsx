import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PostCard from "@/components/PostCard";
import { A } from "@/components/Lang";
import { formatDate, getPost, getPosts, relatedPosts, renderPost, summary, translations } from "@/lib/blog";
import { LANGS, siteLang, to, tr, type Lang } from "@/lib/i18n";
import { absoluteUrl, alternates, brand, jsonLd, ogLocale, SITE_NAME, SITE_NAME_AR, siteName } from "@/lib/site";

type Props = { params: Promise<{ lang: string; slug: string }> };

// كل المقالات بتتبني وقت الـ build، وأي لينك تاني 404
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.flatMap((lang) => getPosts(lang).map(({ slug }) => ({ lang, slug })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: l, slug } = await params, lang = l as Lang, post = getPost(slug, lang);
  if (!post) return {};
  const url = to(lang, `/blog/${slug}`), pair = translations(post, lang);
  return {
    title: { absolute: post.title },
    description: post.description,
    alternates: alternates(lang, { ar: pair.ar && `/blog/${pair.ar}`, en: pair.en && `/blog/${pair.en}` }),
    openGraph: {
      type: "article", locale: ogLocale(lang), siteName: siteName(lang), url, title: post.title, description: post.description,
      publishedTime: post.published, modifiedTime: post.updated, images: [{ url: post.cover, width: 1200, height: 630 }],
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { lang: l, slug } = await params, lang = l as Lang, t = tr(lang), post = getPost(slug, lang);
  if (!post) notFound();
  const url = absoluteUrl(to(lang, `/blog/${slug}`));
  const org = { "@type": "Organization", name: SITE_NAME, alternateName: SITE_NAME_AR, url: absoluteUrl("/"), logo: absoluteUrl("/icons/icon-512.png") };
  const crumbs = [[t("الرئيسية", "Home"), "/"], [t("المدونة", "Blog"), "/blog"], [post.title, `/blog/${post.slug}`]];
  const graph = [
    {
      "@type": "BlogPosting", headline: post.title, description: post.description, image: absoluteUrl(post.cover), url, mainEntityOfPage: url,
      datePublished: post.published, dateModified: post.updated, inLanguage: siteLang(lang), author: org, publisher: org,
    },
    { "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: absoluteUrl(to(lang, href)) })) },
  ];
  const minutes = post.minutes === 1 ? "دقيقة" : post.minutes === 2 ? t("دقيقتان", "", "دقيقتين") : `${post.minutes} ${t("دقائق", "", "دقايق")}`;
  return (
    <>
    <article className="post reading">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@graph": graph })} />
      <nav className="muted" aria-label={t("مسار الصفحة", "Breadcrumb")}><A href="/">{t("الرئيسية", "Home")}</A> / <A href="/blog">{t("المدونة", "Blog")}</A></nav>
      <h1>{post.title}</h1>
      <p className="muted">
        {t(`فريق ${brand(lang)}، `, "Stylisti team, ")}<time dateTime={post.updated}>{formatDate(post.updated, lang)}</time>{t(`، ${minutes} قراءة`, `, ${post.minutes} min read`)}
      </p>
      <div dangerouslySetInnerHTML={{ __html: renderPost(post.body, lang) }} />
      <aside className="card">
        <h2>{t("نسّق من دولابك", "Get outfits from your own wardrobe")}</h2>
        <p>{t("أضف ملابسك إلى ستايليستي واختر المناسبة، وستجد ثلاثة أطقم مما عندك.", "Add your clothes to Stylisti, pick the occasion and get three outfits from what you already have.", "ضيف لبسك على ستايليستي واختار المناسبة، وهتلاقي تلات أطقم من اللي عندك.")} {t("وتستطيع أيضًا", "You can also", "وتقدر كمان")} <A href="/alwan">{t("معرفة ما يليق مع أي لون", "see what goes with any color", "تعرف أي لون يليق مع إيه")}</A>{t("، أو", ", or")} <A href="/check">{t("تصوير قطعة قبل شرائها", "photograph a piece before you buy it", "تصوّر قطعة قبل ما تشتريها")}</A> {t("لترى إن كانت تناسب ملابسك.", "to check it against your clothes.", "وتشوف تنفع مع لبسك ولا لأ.")}</p>
        <A className="btn" href="/start">{t("أضف أول قطعة", "Add your first piece", "ضيف أول قطعة")}</A>
      </aside>
    </article>
    <section className="wrap related">
      <div className="sectionHead"><h2>{t("مقالات قريبة من الموضوع", "Related guides")}</h2><A href="/blog">{t("كل المقالات", "All articles")}</A></div>
      <div className="three">{relatedPosts(post, lang).map((p) => <PostCard key={p.slug} post={summary(p)} />)}</div>
    </section>
    </>
  );
}
