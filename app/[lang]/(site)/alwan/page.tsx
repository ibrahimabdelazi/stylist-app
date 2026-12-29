import ColorMatcher from "@/components/ColorMatcher";
import { A } from "@/components/Lang";
import { COLOR_HEX, colorName } from "@/lib/colors";
import { swatches } from "@/lib/colorguide";
import { tr, type Lang } from "@/lib/i18n";
import { siteMeta } from "@/lib/site";

export const generateMetadata = siteMeta("/alwan",
  { ar: "أداة تنسيق الألوان: اختر اللون واعرف ما يليق معه", en: "Color matching tool for clothes: what goes with what" },
  {
    ar: "اختر لون البنطلون أو القميص أو الفستان، واعرف الألوان التي تليق معه والألوان التي تحتاج إلى حذر. 18 لونًا من الكحلي والبيج إلى الزيتي والنبيتي.",
    en: "Pick the color of your trousers, shirt or dress and see which colors go with it and which to be careful with. 18 colors, from navy and beige to olive.",
  }, true, { ar: "/blog/alwan.png", en: "/blog/en/alwan.png" });

export default async function Colors({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang, t = tr(lang);
  const swatch = (c: string) => <span key={c} className="swatch"><i style={{ background: COLOR_HEX[c] }} />{lang === "en" ? colorName(c, "en") : c}</span>;
  return (
    <div className="wrap alwan">
      <h1>{t("أداة تنسيق الألوان", "Color matching tool")}</h1>
      <p className="lead">{t("اختر لون قطعة موجودة لديك، وستظهر الألوان التي تليق معها مرسومة على طقم كامل.", "Pick the color of something you own and see the colors that go with it, drawn on a full outfit.")}</p>
      <ColorMatcher />
      <article className="post">
        <h2>{t("جدول الألوان: كل لون وما يليق معه", "Color chart: every color and what goes with it")}</h2>
        <p>{t("الألوان في كل صف مرتبة من الأسهل، فإذا كنت مستعجلًا فخذ أول لونين. وتختلف درجات اللون الواحد كثيرًا، لذلك انظر إلى القطعتين معًا في ضوء النهار قبل الخروج.", "Each row starts with the easiest match, so take the first two if you're in a hurry. Shades vary a lot, so look at both pieces together in daylight before you go out.")}</p>
        <div className="tableWrap"><table>
          <thead><tr><th scope="col">{t("اللون", "Color")}</th><th scope="col">{t("ألوان تليق معه", "Goes with")}</th><th scope="col">{t("يحتاج إلى حذر", "Be careful with")}</th></tr></thead>
          <tbody>{swatches.map((g) => <tr key={g.id}><th scope="row">{swatch(g.color)}</th><td>{g.matches.map(swatch)}</td><td>{t(g.careful)}</td></tr>)}</tbody>
        </table></div>
        <h2>{t("كيف تستخدم النتيجة؟", "How to use the result")}</h2>
        {lang === "en" ? (
          <ul>
            <li>Two clear colors are enough for one outfit. Keep the third for shoes or a bag. <A href="/blog/match-clothes-colors">The guide to matching clothes colors</A> shows how much of each to use.</li>
            <li>If both colors are dark, add something light near your face or in your shoes.</li>
            <li>Trousers are the hardest piece to swap, so start there. There are six ready outfits for <A href="/blog/what-to-wear-with-navy-trousers">navy trousers</A>.</li>
            <li>With a dress or an abaya, the second color shows in the hijab and shoes. See <A href="/blog/hijab-color-with-dress">hijab colors by dress color</A> and <A href="/blog/abaya-outfit-ideas">abaya outfit ideas</A>.</li>
            <li>The color near your face also depends on your skin tone, as <A href="/blog/hijab-colors-for-skin-tone">the hijab color guide</A> explains.</li>
          </ul>
        ) : (
          <ul>
            <li>لونان واضحان يكفيان في الطقم، والثالث للحذاء أو الحقيبة. ويشرح <A href="/blog/tansiq-alwan-almalabis">دليل تنسيق ألوان الملابس</A> كيف توزع المساحات بينها.</li>
            <li>إذا كان اللونان غامقين، فأضف قطعة فاتحة قرب الوجه أو في الحذاء.</li>
            <li>البنطلون هو أصعب قطعة في التبديل، فابدأ به. ولدينا أطقم جاهزة <A href="/blog/tansiq-albantalon-alkohli">للبنطلون الكحلي</A> و<A href="/blog/tansiq-albantalon-albeij">للبنطلون البيج</A> و<A href="/blog/tansiq-albantalon-alzaiti">للبنطلون الزيتي</A> و<A href="/blog/tansiq-albantalon-alaswad">الأسود</A> و<A href="/blog/tansiq-albantalon-alramadi">الرمادي</A> و<A href="/blog/tansiq-albantalon-albunni">البني</A> و<A href="/blog/tansiq-albantalon-alabyad">الأبيض</A> و<A href="/blog/tansiq-albantalon-aljamali-walnabiti">النبيتي</A>.</li>
            <li>للعباية ترتيب مختلف، لأن اللون الثاني يظهر في الطرحة والحذاء، وتجدين أمثلته في <A href="/blog/tansiq-alabaya">دليل تنسيق العباية</A>. وللفساتين جدولان: <A href="/blog/lawn-altarha-maa-alfustan">لون الطرحة</A> و<A href="/blog/lawn-alhitha-maa-alfustan">لون الحذاء</A>.</li>
            <li>اللون القريب من الوجه يتأثر ببشرتك، فقارن النتيجة مع <A href="/blog/alwan-almalabis-hasab-albashra">الألوان المناسبة لكل بشرة</A>.</li>
          </ul>
        )}
        <aside className="card">
          <h2>{t("جرّب الألوان على ملابسك", "Try the colors on your own clothes")}</h2>
          <p>{t("أضف قطع دولابك إلى ستايليستي واختر المناسبة، وستحصل على ثلاثة أطقم متناسقة الألوان مما تملكه.", "Add your clothes to Stylisti, pick the occasion and get three color-matched outfits from what you own.")}</p>
          <A className="btn" href="/start">{t("أضف أول قطعة", "Add your first piece")}</A>
        </aside>
      </article>
    </div>
  );
}
