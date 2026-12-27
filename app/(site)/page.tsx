import type { Metadata } from "next";
import Board, { artPieces } from "@/components/Board";
import DemoButton from "@/components/DemoButton";
import HeroLooks from "@/components/HeroLooks";
import PostCard from "@/components/PostCard";
import { artUrl, LOOKS } from "@/lib/art";
import { getPost, summary } from "@/lib/blog";
import { sampleArt, sampleItems } from "@/lib/sample";
import { absoluteUrl, jsonLd, SITE_NAME, SITE_NAME_AR } from "@/lib/site";

// مقالات الصفحة الرئيسية: بتتغير مع الموسم
const FEATURED = ["malabis-ramadan", "malabis-hodoor-alfarah", "tansiq-alwan-almalabis"];
const GUIDES = [["malabis-aldawam", "لبس الدوام"], ["malabis-moqabalat-alamal", "مقابلات العمل"], ["malabis-alkhotoba", "الخطوبة"], ["malabis-aleid", "ملابس العيد"], ["lawn-altarha-maa-alfustan", "لون الطرحة مع الفستان"], ["tansiq-alabaya", "تنسيق العباية"], ["alwan-althawb-walshimagh", "الثوب والشماغ"], ["malabis-shatawiya-rijali", "شتوي رجالي"]];

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const org = { "@type": "Organization", "@id": absoluteUrl("/#org"), name: SITE_NAME, alternateName: SITE_NAME_AR, url: absoluteUrl("/"), logo: absoluteUrl("/icons/icon-512.png") };
  const site = { "@type": "WebSite", name: SITE_NAME, alternateName: SITE_NAME_AR, url: absoluteUrl("/"), inLanguage: "ar", publisher: { "@id": org["@id"] } };
  const products = sampleItems();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@graph": [org, site] })} />
      <section className="wrap split heroRow">
        <div className="say">
          <h1>عندك لبس كتير ومش عارف تلبس إيه؟</h1>
          <p>صوّر دولابك، قول رايح فين، وخد 3 أطقم من لبسك إنت. ولو ناقصك قطعة، نقولك تلاقيها فين وبكام.</p>
          <div className="ctas"><a className="btn auto" href="/start">ابدأ بدولابك</a><DemoButton /></div>
        </div>
        <HeroLooks />
      </section>
      <section className="band"><div className="wrap">
        <h2>من الدولاب للطقم في 3 خطوات</h2>
        <div className="three">
          <div><div className="stepPic trio"><img src={artUrl("shirt-sky")} alt="" /><img src={artUrl("jeans-blue")} alt="" /><img src={artUrl("sneaker-white")} alt="" /></div><h3>صوّر لبسك</h3><p>كذا قطعة في صورة واحدة، أو علّم على القطع الأساسية اللي عندك من غير تصوير.</p></div>
          <div><div className="stepPic words">{["فرح", "شغل", "خطوبة", "خروجة", "زيارة عائلية", "عزاء"].map((t, i) => <span key={t} className={`tag ${i ? "" : "dark"}`}>{t}</span>)}</div><h3>قول رايح فين</h3><p>فرح، شغل، جمعة مع العيلة أو عزاء. وسؤال واحد بس عشان الطقم يطلع مظبوط.</p></div>
          <div><div className="stepPic"><Board pieces={artPieces(LOOKS.workMen)} /></div><h3>اختار وبدّل</h3><p>3 أطقم وسبب كل واحد. قطعة مش عاجباك؟ اضغط عليها تتغير لوحدها.</p></div>
        </div>
      </div></section>
      <section className="wrap split">
        <div className="verdict buy"><img src={artUrl("blazer-gray")} alt="" /><div><b className="h">اشتريه</b><p>مثال: يمشي مع الـ 4 قمصان اللي عندك، ومعندكش بليزر.</p></div></div>
        <div className="say"><h2>في المحل ومحتار؟ صوّر القطعة الأول</h2><p>ستايليستي يقولك اشتريها ولا بلاش، هتلبسها مع إيه، ولو عندك زيها أصلًا.</p><a href="/check">جرّبها على قطعة</a></div>
      </section>
      <section className="band sand"><div className="wrap">
        <h2>القطعة اللي ناقصاك، من محل في مصر</h2><p>بالسعر والمقاس ومكان الشراء. المنتجات هنا تجريبية.</p>
        <ul className="four">{(["s1", "s8", "s3", "s9"] as const).map((id) => { const p = products.find((x) => x.id === id)!; return <li key={id}><a className="card" href={`/store/${id}`}><img src={sampleArt(p.image)!} alt="" loading="lazy" />{p.name}<b>{p.shop!.price} جنيه</b></a></li>; })}</ul>
      </div></section>
      <section className="wrap">
        <div className="sectionHead"><h2>من المدونة</h2><a href="/blog">كل المقالات</a></div>
        <div className="three">{FEATURED.map((slug) => <PostCard key={slug} post={summary(getPost(slug)!)} />)}</div>
        <nav className="chips guides" aria-label="أدلة التنسيق">{GUIDES.map(([slug, name]) => <a key={slug} className="chip" href={`/blog/${slug}`}>{name}</a>)}<a className="chip" href="/alwan">أداة تنسيق الألوان</a></nav>
      </section>
      <section className="wrap"><div className="feature shopCall"><div><h2>عندك محل لبس أو إكسسوارات؟</h2><p>منتجك يظهر للعميل وهو محتاجه عشان يكمّل طقمه. الاشتراك مجاني لفترة محدودة.</p></div><a className="btn secondary auto" href="/shops">سجّل محلك</a></div></section>
    </>
  );
}
