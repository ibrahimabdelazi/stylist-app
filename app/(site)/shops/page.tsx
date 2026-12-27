import type { Metadata } from "next";
import Board, { artPieces } from "@/components/Board";
import { Star } from "@/components/Icon";
import ShopForm from "@/components/ShopForm";
import { artUrl, LOOKS } from "@/lib/art";

const title = "سجّل محلك وضيف منتجاتك";
const description = "عندك محل لبس أو إكسسوارات في مصر؟ ضيف منتجاتك على ستايليستي مجانًا لفترة محدودة، وتظهر للعملاء لما تكمّل طقم عندهم.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/shops" }, openGraph: { title, description, url: "/shops", locale: "ar_EG", type: "website", images: ["/blog/default.png"] } };

export default function Shops() {
  return (
    <>
      <section className="wrap split">
        <div className="say">
          <h1>منتجك يظهر للعميل وهو بيدوّر على القطعة دي بالظبط</h1>
          <p>عميل رايح فرح وناقصه جزمة رسمي؟ ستايليستي يوريه جزمتك جوه الطقم، بسعرها وعنوانك.</p>
          <a className="btn auto" href="#form">سجّل محلك مجانًا</a>
        </div>
        <div className="stage">
          <Board pieces={artPieces(LOOKS.workMen)} />
          <div className="card note"><small><Star size={13} />كمّل الطقم</small><b>جزمة جلد بني</b><div>1650 جنيه</div><small>محلك وعنوانك هنا</small></div>
        </div>
      </section>
      <section className="band"><div className="wrap">
        <h2>تعمل إيه؟</h2>
        <div className="three">
          <div><div className="stepPic"><img src={artUrl("oxford-brown")} alt="" /></div><h3>صوّر المنتج</h3><p>من الموبايل. راجع الاسم واللون، واكتب السعر والمقاسات.</p></div>
          <div><div className="stepPic"><Board pieces={artPieces(LOOKS.workMen)} /></div><h3>يدخل في الأطقم</h3><p>بيظهر بس لما يكمّل طقم العميل فعلًا، مش إعلان وخلاص.</p></div>
          <div><div className="stepPic"><dl className="stats"><div><dd>128</dd><dt>ظهور في الأطقم</dt></div><div><dd>19</dd><dt>حفظوا المنتج</dt></div></dl></div><h3>تابع اللي حصل</h3><p>تعرف كام عميل ظهرله منتجك وكام واحد حفظه وفتح مكان الشراء. الأرقام اللي هنا مثال.</p></div>
        </div>
      </div></section>
      <section className="wrap split top" id="form">
        <div className="say"><h2>سجّل محلك</h2><p>الاشتراك مجاني لفترة محدودة. ينفع محل في الشارع، أونلاين، أو الاتنين. لازم عنوان أو لينك.</p></div>
        <ShopForm />
      </section>
      <section className="wrap"><p>عايز تعرف العملاء بيسألوا عن إيه؟ شوف <a href="/blog/tansiq-albleezer">أدلة تنسيق القطع زي البليزر</a> و<a href="/blog/lawn-alhitha-maa-albadla">لون الجزمة مع البدلة</a>، وصوّر منتجاتك بالألوان اللي بتتطلب معاها.</p></section>
    </>
  );
}
