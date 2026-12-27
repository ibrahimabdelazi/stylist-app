import type { Metadata } from "next";
import ColorMatcher from "@/components/ColorMatcher";
import { COLOR_HEX } from "@/lib/colors";
import { swatches } from "@/lib/colorguide";

const title = "أداة تنسيق الألوان: اختر اللون واعرف ما يليق معه";
const description = "اختر لون البنطلون أو القميص أو الفستان، واعرف الألوان التي تليق معه والألوان التي تحتاج إلى حذر. 18 لونًا من الكحلي والبيج إلى الزيتي والنبيتي.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/alwan" },
  openGraph: { title, description, url: "/alwan", type: "website", images: ["/blog/alwan.png"] },
};

const Swatch = ({ color }: { color: string }) => <span className="swatch"><i style={{ background: COLOR_HEX[color] }} />{color}</span>;

export default function Colors() {
  return (
    <div className="wrap alwan">
      <h1>أداة تنسيق الألوان</h1>
      <p className="lead">اختر لون قطعة موجودة لديك، وستظهر الألوان التي تليق معها مرسومة على طقم كامل.</p>
      <ColorMatcher />
      <article className="post">
        <h2>جدول الألوان: كل لون وما يليق معه</h2>
        <p>الألوان في كل صف مرتبة من الأسهل، فإذا كنت مستعجلًا فخذ أول لونين. وتختلف درجات اللون الواحد كثيرًا، لذلك انظر إلى القطعتين معًا في ضوء النهار قبل الخروج.</p>
        <div className="tableWrap"><table>
          <thead><tr><th scope="col">اللون</th><th scope="col">ألوان تليق معه</th><th scope="col">يحتاج إلى حذر</th></tr></thead>
          <tbody>{swatches.map((g) => (
            <tr key={g.id}><th scope="row"><Swatch color={g.color} /></th><td>{g.matches.map((c) => <Swatch key={c} color={c} />)}</td><td>{g.careful}</td></tr>
          ))}</tbody>
        </table></div>
        <h2>كيف تستخدم النتيجة؟</h2>
        <ul>
          <li>لونان واضحان يكفيان في الطقم، والثالث للحذاء أو الحقيبة. ويشرح <a href="/blog/tansiq-alwan-almalabis">دليل تنسيق ألوان الملابس</a> كيف توزع المساحات بينها.</li>
          <li>إذا كان اللونان غامقين، فأضف قطعة فاتحة قرب الوجه أو في الحذاء.</li>
          <li>البنطلون هو أصعب قطعة في التبديل، فابدأ به. ولدينا أطقم جاهزة <a href="/blog/tansiq-albantalon-alkohli">للبنطلون الكحلي</a> و<a href="/blog/tansiq-albantalon-albeij">للبنطلون البيج</a> و<a href="/blog/tansiq-albantalon-alzaiti">للبنطلون الزيتي</a> و<a href="/blog/tansiq-albantalon-alaswad">الأسود</a> و<a href="/blog/tansiq-albantalon-alramadi">الرمادي</a> و<a href="/blog/tansiq-albantalon-albunni">البني</a> و<a href="/blog/tansiq-albantalon-alabyad">الأبيض</a> و<a href="/blog/tansiq-albantalon-aljamali-walnabiti">النبيتي</a>.</li>
          <li>للعباية ترتيب مختلف، لأن اللون الثاني يظهر في الطرحة والحذاء، وتجدين أمثلته في <a href="/blog/tansiq-alabaya">دليل تنسيق العباية</a>. وللفساتين جدولان: <a href="/blog/lawn-altarha-maa-alfustan">لون الطرحة</a> و<a href="/blog/lawn-alhitha-maa-alfustan">لون الحذاء</a>.</li>
          <li>اللون القريب من الوجه يتأثر ببشرتك، فقارن النتيجة مع <a href="/blog/alwan-almalabis-hasab-albashra">الألوان المناسبة لكل بشرة</a>.</li>
        </ul>
        <aside className="card">
          <h2>جرّب الألوان على ملابسك</h2>
          <p>أضف قطع دولابك إلى ستايليستي واختر المناسبة، وستحصل على ثلاثة أطقم متناسقة الألوان مما تملكه.</p>
          <a className="btn" href="/start">أضف أول قطعة</a>
        </aside>
      </article>
    </div>
  );
}
