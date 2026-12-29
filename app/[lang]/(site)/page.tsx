import Board from "@/components/Board";
import DemoButton from "@/components/DemoButton";
import { A, SamplePrice } from "@/components/Lang";
import HeroLooks from "@/components/HeroLooks";
import PostCard from "@/components/PostCard";
import { artUrl, LOOKS } from "@/lib/art";
import { getPost, summary } from "@/lib/blog";
import { DEFAULT_CTX, to, tr, type Lang } from "@/lib/i18n";
import { sampleArt, sampleItems } from "@/lib/sample";
import { absoluteUrl, jsonLd, SITE_DESCRIPTION, SITE_NAME, SITE_NAME_AR, SITE_TITLE, siteMeta } from "@/lib/site";

// مقالات الصفحة الرئيسية: بتتغير مع الموسم
const FEATURED: Record<Lang, string[]> = { ar: ["malabis-ramadan", "malabis-hodoor-alfarah", "tansiq-alwan-almalabis"], en: ["what-to-wear-to-iftar", "arab-wedding-guest-outfit", "match-clothes-colors"] };
const GUIDES: Record<Lang, [string, string][]> = {
  ar: [["malabis-aldawam", "لبس الدوام"], ["malabis-moqabalat-alamal", "مقابلات العمل"], ["malabis-alkhotoba", "الخطوبة"], ["malabis-aleid", "ملابس العيد"], ["lawn-altarha-maa-alfustan", "لون الطرحة مع الفستان"], ["tansiq-alabaya", "تنسيق العباية"], ["alwan-althawb-walshimagh", "الثوب والشماغ"], ["malabis-shatawiya-rijali", "شتوي رجالي"]],
  en: [["what-to-wear-in-egypt", "Egypt packing guide"], ["what-to-wear-in-dubai", "Dubai dress code"], ["what-to-wear-in-morocco", "What to wear in Morocco"], ["hijab-color-with-dress", "Hijab colors by dress"], ["nikah-walima-guest-outfit", "Nikah and walima guest"], ["henna-night-outfit", "Henna night"], ["what-to-wear-for-eid", "Eid outfits"], ["modest-work-outfits", "Modest workwear"]],
};

export const generateMetadata = siteMeta("/", SITE_TITLE, SITE_DESCRIPTION, true);

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang, t = tr(lang);
  const org = { "@type": "Organization", "@id": absoluteUrl("/#org"), name: SITE_NAME, alternateName: SITE_NAME_AR, url: absoluteUrl("/"), logo: absoluteUrl("/icons/icon-512.png") };
  const site = { "@type": "WebSite", name: SITE_NAME, alternateName: SITE_NAME_AR, url: absoluteUrl(to(lang, "/")), inLanguage: lang, publisher: { "@id": org["@id"] } };
  const products = sampleItems({ ...DEFAULT_CTX, lang }); // الأسعار بالجنيه، و SamplePrice بيحولها لبلد الزائر
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@graph": [org, site] })} />
      <section className="wrap split heroRow">
        <div className="say">
          <h1>{t("لديك ملابس كثيرة ولا تعرف ماذا تلبس؟", "A full wardrobe and nothing to wear?")}</h1>
          <p>{t("صوّر دولابك، واختر المناسبة، واحصل على 3 أطقم من ملابسك أنت. وإذا نقصتك قطعة، نخبرك أين تجدها في بلدك وبكم.", "Photograph your clothes, say where you're going and get three outfits from what you own. If a piece is missing, we'll show you a shop in your country that has it, and the price.")}</p>
          <div className="ctas"><A className="btn auto" href="/start">{t("ابدأ بدولابك", "Start your wardrobe")}</A><DemoButton /></div>
        </div>
        <HeroLooks />
      </section>
      <section className="band"><div className="wrap">
        <h2>{t("من الدولاب إلى الطقم في 3 خطوات", "From wardrobe to outfit in 3 steps")}</h2>
        <div className="three">
          <div><div className="stepPic trio"><img src={artUrl("shirt-sky")} alt="" /><img src={artUrl("jeans-blue")} alt="" /><img src={artUrl("sneaker-white")} alt="" /></div><h3>{t("صوّر ملابسك", "Photograph your clothes")}</h3><p>{t("عدة قطع في صورة واحدة، أو حدد القطع الأساسية التي لديك دون تصوير.", "Several pieces in one photo, or just tick the basics you own.")}</p></div>
          <div><div className="stepPic words">{(lang === "en" ? ["Wedding", "Work", "Job interview", "Date night", "Eid", "Funeral"] : ["زفاف", "عمل", "العيد", "خطوبة", "زيارة عائلية", "عزاء"]).map((name, i) => <span key={name} className={`tag ${i ? "" : "dark"}`}>{name}</span>)}</div><h3>{t("اختر المناسبة", "Pick the occasion")}</h3><p>{t("زفاف أو عمل أو عيد أو عزاء، ثم سؤال واحد فقط ليأتي الطقم مناسبًا.", "A wedding, work, a date or a funeral, then one quick question so the outfit fits the setting.")}</p></div>
          <div><div className="stepPic"><Board art={LOOKS.workMen} /></div><h3>{t("اختر وبدّل", "Choose and swap")}</h3><p>{t("3 أطقم مع سبب كل واحد. لا تعجبك قطعة؟ اضغط عليها لتتغير وحدها.", "Three outfits, each with a reason. Not keen on one piece? Tap it to swap just that one.")}</p></div>
        </div>
      </div></section>
      <section className="wrap split">
        <div className="verdict buy"><img src={artUrl("blazer-gray")} alt="" /><div><b className="h">{t("اشترِه", "Buy it")}</b><p>{t("مثال: يناسب 4 قمصان لديك، وليس عندك بليزر.", "Example: it goes with 4 of your shirts and you don't own a blazer.")}</p></div></div>
        <div className="say"><h2>{t("في المحل ومحتار؟ صوّر القطعة أولًا", "Unsure in the shop? Take a photo first")}</h2><p>{t("يخبرك ستايليستي إن كانت تستحق الشراء، وماذا تلبس معها، وهل لديك مثلها أصلًا.", "Stylisti tells you if it's worth buying, what you'd wear it with and whether you already own one like it.")}</p><A href="/check">{t("جرّبها على قطعة", "Try it on a piece")}</A></div>
      </section>
      <section className="band sand"><div className="wrap">
        <h2>{t("القطعة التي تنقصك، من محل في بلدك", "The piece you're missing, from a shop in your country")}</h2><p>{t("بالسعر والمقاس ومكان الشراء. المنتجات والأسعار هنا تجريبية.", "With the price, sizes and where to buy it. The products and prices shown here are samples.")}</p>
        <ul className="four">{(["s1", "s8", "s3", "s9"] as const).map((id) => { const p = products.find((x) => x.id === id)!; return <li key={id}><A className="card" href={`/store/${id}`}><img src={sampleArt(p.image)!} alt="" loading="lazy" />{p.name}<b><SamplePrice egp={p.shop!.price} /></b></A></li>; })}</ul>
      </div></section>
      <section className="wrap">
        <div className="sectionHead"><h2>{t("من المدونة", "From the blog")}</h2><A href="/blog">{t("كل المقالات", "All articles")}</A></div>
        <div className="three">{FEATURED[lang].map((slug) => <PostCard key={slug} post={summary(getPost(slug, lang)!)} />)}</div>
        <nav className="chips guides" aria-label={t("أدلة التنسيق", "Style guides")}>{GUIDES[lang].map(([slug, name]) => <A key={slug} className="chip" href={`/blog/${slug}`}>{name}</A>)}<A className="chip" href="/alwan">{t("أداة تنسيق الألوان", "Color matching tool")}</A></nav>
      </section>
      <section className="wrap"><div className="feature shopCall"><div><h2>{t("عندك محل ملابس أو إكسسوارات؟", "Do you sell clothes or accessories?")}</h2><p>{t("يظهر منتجك للعميل عندما يحتاج إليه لإكمال طقمه. الاشتراك مجاني لفترة محدودة.", "Your product appears when a customer needs it to complete an outfit. Free for a limited time.")}</p></div><A className="btn secondary auto" href="/shops">{t("سجّل محلك", "Register your shop")}</A></div></section>
    </>
  );
}
