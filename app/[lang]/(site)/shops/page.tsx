import Board from "@/components/Board";
import { Star } from "@/components/Icon";
import { A, SamplePrice } from "@/components/Lang";
import ShopForm from "@/components/ShopForm";
import { artName, artUrl, LOOKS } from "@/lib/art";
import { DEFAULT_CTX, tr, type Lang } from "@/lib/i18n";
import { siteMeta } from "@/lib/site";

export const generateMetadata = siteMeta("/shops",
  { ar: "سجّل محلك وأضف منتجاتك", en: "Register your shop and add your products", eg: "سجّل محلك وضيف منتجاتك" },
  { ar: "عندك محل ملابس أو إكسسوارات؟ أضف منتجاتك إلى ستايليستي مجانًا لفترة محدودة، لتظهر للعملاء في بلدك عندما تكمل أطقمهم.", en: "Do you sell clothes or accessories? Add your products to Stylisti free for a limited time and reach customers in your country when they need that exact piece.", eg: "عندك محل لبس أو إكسسوارات؟ ضيف منتجاتك على ستايليستي مجانًا لفترة محدودة، وهتظهر للعملاء في بلدك لما تكمّل أطقمهم." });

export default async function Shops({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang, t = tr(lang);
  return (
    <>
      <section className="wrap split">
        <div className="say">
          <h1>{t("منتجك يظهر للعميل وهو يحتاج هذه القطعة بالتحديد", "Your product, shown when a customer needs exactly that piece", "منتجك بيظهر للعميل وهو محتاج القطعة دي بالظبط")}</h1>
          <p>{t("عميل عنده حفل زفاف وينقصه حذاء رسمي؟ يعرض له ستايليستي حذاءك داخل الطقم، بسعره وعنوان محلك.", "Someone has a wedding and no smart shoes? Stylisti shows yours inside the outfit, with the price and your address.", "عميل عنده فرح وناقصه جزمة كلاسيك؟ ستايليستي بيعرضله جزمتك جوه الطقم، بسعرها وعنوان محلك.")}</p>
          <a className="btn auto" href="#form">{t("سجّل محلك مجانًا", "Register for free")}</a>
        </div>
        <div className="stage">
          <Board art={LOOKS.workMen} />
          <div className="card note"><small><Star size={13} />{t("يكمل الطقم", "Completes the outfit", "بيكمّل الطقم")}</small><b>{artName("oxford-brown", { ...DEFAULT_CTX, lang })}</b><div><SamplePrice egp={1650} /></div><small>{t("محلك وعنوانك هنا", "Your shop and address here")}</small></div>
        </div>
      </section>
      <section className="band"><div className="wrap">
        <h2>{t("كيف يعمل؟", "How it works", "بيشتغل إزاي؟")}</h2>
        <div className="three">
          <div><div className="stepPic"><img src={artUrl("oxford-brown")} alt="" /></div><h3>{t("صوّر المنتج", "Photograph the product")}</h3><p>{t("من هاتفك. راجع الاسم واللون، ثم اكتب السعر بعملة بلدك والمقاسات.", "From your phone. Check the name and color, then add the price in your currency and the sizes.", "من موبايلك. راجع الاسم واللون، وبعدها اكتب السعر بعملة بلدك والمقاسات.")}</p></div>
          <div><div className="stepPic"><Board art={LOOKS.workMen} /></div><h3>{t("يدخل في الأطقم", "It joins outfits", "بيدخل في الأطقم")}</h3><p>{t("يظهر للعملاء في بلدك عندما يكمل أطقمهم فعلًا، وليس إعلانًا عشوائيًا.", "Customers in your country see it when it really completes their outfit, not as a random ad.", "بيظهر للعملاء في بلدك لما يكمّل أطقمهم فعلًا، مش إعلان عشوائي.")}</p></div>
          <div><div className="stepPic"><dl className="stats"><div><dd>128</dd><dt>{t("ظهور في الأطقم", "shown in outfits")}</dt></div><div><dd>19</dd><dt>{t("حفظوا المنتج", "saved it")}</dt></div></dl></div><h3>{t("تابع النتائج", "See the results", "تابع النتايج")}</h3><p>{t("تعرف كم عميلًا رأى منتجك، وكم واحدًا حفظه أو فتح مكان الشراء. الأرقام هنا مثال.", "Know how many customers saw your product, saved it or opened where to buy it. The numbers here are an example.", "هتعرف كام عميل شاف منتجك، وكام واحد حفظه أو فتح مكان الشرا. الأرقام هنا مثال.")}</p></div>
        </div>
      </div></section>
      <section className="wrap split top" id="form">
        <div className="say"><h2>{t("سجّل محلك", "Register your shop")}</h2><p>{t("الاشتراك مجاني لفترة محدودة، للمحلات والمتاجر الإلكترونية. تحتاج فقط إلى عنوان أو رابط.", "Free for a limited time, for physical and online shops. You need an address or a link.", "الاشتراك مجاني لفترة محدودة، للمحلات والمتاجر الأونلاين. محتاج عنوان أو رابط بس.")}</p></div>
        <ShopForm />
      </section>
      <section className="wrap"><p>{t("تريد معرفة ما يسأل عنه العملاء؟ اقرأ", "Want to know what customers ask about? Read", "عايز تعرف العملاء بيسألوا عن إيه؟ اقرا")} <A href={t("/blog/tansiq-albleezer", "/blog/what-to-wear-with-navy-trousers")}>{t("دليل تنسيق البليزر", "what goes with navy trousers")}</A> {t("و", "and")} <A href={t("/blog/lawn-alhitha-maa-albadla", "/blog/hijab-color-with-dress")}>{t("لون الحذاء مع البدلة", "which hijab color suits each dress", "لون الجزمة مع البدلة")}</A>{t("، وصوّر منتجاتك بالألوان التي يبحثون عنها.", ", then photograph your products in the colors they look for.", "، وصوّر منتجاتك بالألوان اللي بيدوّروا عليها.")}</p></section>
    </>
  );
}
