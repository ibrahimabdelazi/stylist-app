import ColorMatcher from "@/components/ColorMatcher";
import { A } from "@/components/Lang";
import { COLOR_HEX, colorName } from "@/lib/colors";
import { swatches } from "@/lib/colorguide";
import { tr, type Lang } from "@/lib/i18n";
import { siteMeta } from "@/lib/site";

export const generateMetadata = siteMeta("/alwan",
  { ar: "أداة تنسيق الألوان: اختر اللون واعرف ما يليق معه", en: "Color matching tool for clothes: what goes with what", eg: "أداة تنسيق الألوان: اختار اللون واعرف يليق مع إيه" },
  {
    ar: "اختر لون البنطلون أو القميص أو الفستان، واعرف الألوان التي تليق معه والألوان التي تحتاج إلى حذر. 18 لونًا من الكحلي والبيج إلى الزيتي والنبيتي.",
    en: "Pick the color of your trousers, shirt or dress and see which colors go with it and which to be careful with. 18 colors, from navy and beige to olive.", eg: "اختار لون البنطلون أو القميص أو الفستان، واعرف الألوان اللي تليق معاه والألوان اللي محتاجة تاخد بالك منها. 18 لون من الكحلي والبيج للزيتي والنبيتي.",
  }, true, { ar: "/blog/alwan.png", en: "/blog/en/alwan.png" });

export default async function Colors({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang, t = tr(lang);
  const swatch = (c: string) => <span key={c} className="swatch"><i style={{ background: COLOR_HEX[c] }} />{lang === "ar" ? c : colorName(c, lang)}</span>;
  return (
    <div className="wrap alwan">
      <h1>{t("أداة تنسيق الألوان", "Color matching tool")}</h1>
      <p className="lead">{t("اختر لون قطعة عندك، وسترى الألوان التي تليق معها على طقم كامل.", "Pick the color of something you own and see the colors that go with it, drawn on a full outfit.", "اختار لون قطعة عندك، وهتشوف الألوان اللي تليق معاها على طقم كامل.")}</p>
      <ColorMatcher />
      <article className="post">
        <h2>{t("جدول الألوان: كل لون وما يليق معه", "Color chart: every color and what goes with it", "جدول الألوان: كل لون ويليق مع إيه")}</h2>
        <p>{t("الألوان في كل صف مرتبة من الأسهل، فإذا كنت مستعجلًا فاختر أول لونين. ودرجات اللون الواحد كثيرة، لذلك انظر إلى القطعتين معًا في ضوء النهار قبل الخروج.", "Each row starts with the easiest match, so take the first two if you're in a hurry. Shades vary a lot, so look at both pieces together in daylight before you go out.", "الألوان في كل صف مترتبة من الأسهل، فلو مستعجل خد أول لونين. درجات اللون الواحد بتفرق كتير، فبص على القطعتين جنب بعض في نور النهار قبل ما تنزل.")}</p>
        <div className="tableWrap"><table>
          <thead><tr><th scope="col">{t("اللون", "Color")}</th><th scope="col">{t("ألوان تليق معه", "Goes with", "ألوان تليق معاه")}</th><th scope="col">{t("انتبه مع", "Be careful with", "خد بالك من")}</th></tr></thead>
          <tbody>{swatches.map((g) => <tr key={g.id}><th scope="row">{swatch(g.color)}</th><td>{g.matches.map(swatch)}</td><td>{t(g.careful)}</td></tr>)}</tbody>
        </table></div>
        <h2>{t("كيف تستخدم النتيجة؟", "How to use the result", "تستخدم النتيجة إزاي؟")}</h2>
        {lang === "en" ? (
          <ul>
            <li>Two clear colors are enough for one outfit. Keep the third for shoes or a bag. <A href="/blog/match-clothes-colors">The guide to matching clothes colors</A> shows how much of each to use.</li>
            <li>If both colors are dark, add something light near your face or in your shoes.</li>
            <li>Trousers are the hardest piece to swap, so start there. There are six ready outfits for <A href="/blog/what-to-wear-with-navy-trousers">navy trousers</A>.</li>
            <li>With a dress or an abaya, the second color shows in the hijab and shoes. See <A href="/blog/hijab-color-with-dress">hijab colors by dress color</A> and <A href="/blog/abaya-outfit-ideas">abaya outfit ideas</A>.</li>
            <li>The color near your face also depends on your skin tone, as <A href="/blog/hijab-colors-for-skin-tone">the hijab color guide</A> explains.</li>
          </ul>
        ) : lang === "eg" ? (
          <ul>
            <li>لونين واضحين كفاية في الطقم، والتالت للجزمة أو الشنطة. و<A href="/blog/tansiq-alwan-almalabis">دليل تنسيق ألوان الملابس</A> بيشرح توزع كل لون فين.</li>
            <li>لو اللونين غامقين، ضيف حاجة فاتحة قريبة من وشك أو في الجزمة.</li>
            <li>البنطلون أصعب قطعة تتبدل، فابدأ بيه. عندنا أطقم جاهزة <A href="/blog/tansiq-albantalon-alkohli">للبنطلون الكحلي</A> و<A href="/blog/tansiq-albantalon-albeij">البيج</A> و<A href="/blog/tansiq-albantalon-alzaiti">الزيتي</A> و<A href="/blog/tansiq-albantalon-alaswad">الأسود</A> و<A href="/blog/tansiq-albantalon-alramadi">الرمادي</A> و<A href="/blog/tansiq-albantalon-albunni">البني</A> و<A href="/blog/tansiq-albantalon-alabyad">الأبيض</A> و<A href="/blog/tansiq-albantalon-aljamali-walnabiti">الجملي والنبيتي</A>.</li>
            <li>العباية ليها ترتيب تاني، عشان اللون التاني بيبان في الطرحة والجزمة، والأمثلة في <A href="/blog/tansiq-alabaya">دليل تنسيق العباية</A>. وللفساتين جدولين: <A href="/blog/lawn-altarha-maa-alfustan">لون الطرحة</A> و<A href="/blog/lawn-alhitha-maa-alfustan">لون الجزمة</A>.</li>
            <li>اللون القريب من الوش بيفرق على حسب بشرتك، فقارن النتيجة مع <A href="/blog/alwan-almalabis-hasab-albashra">الألوان المناسبة لكل بشرة</A>.</li>
          </ul>
        ) : (
          <ul>
            <li>لونان واضحان يكفيان في الطقم، والثالث للحذاء أو الشنطة. ويشرح <A href="/blog/tansiq-alwan-almalabis">دليل تنسيق ألوان الملابس</A> كيف توزع المساحات بينها.</li>
            <li>إذا كان اللونان غامقين، فأضف قطعة فاتحة قريبة من الوجه أو في الحذاء.</li>
            <li>البنطلون أصعب قطعة في التبديل، فابدأ به. وعندنا أطقم جاهزة <A href="/blog/tansiq-albantalon-alkohli">للبنطلون الكحلي</A> و<A href="/blog/tansiq-albantalon-albeij">للبنطلون البيج</A> و<A href="/blog/tansiq-albantalon-alzaiti">للبنطلون الزيتي</A> و<A href="/blog/tansiq-albantalon-alaswad">الأسود</A> و<A href="/blog/tansiq-albantalon-alramadi">الرمادي</A> و<A href="/blog/tansiq-albantalon-albunni">البني</A> و<A href="/blog/tansiq-albantalon-alabyad">الأبيض</A> و<A href="/blog/tansiq-albantalon-aljamali-walnabiti">النبيتي</A>.</li>
            <li>للعباية ترتيب مختلف، لأن اللون الثاني يظهر في الطرحة والحذاء، والأمثلة في <A href="/blog/tansiq-alabaya">دليل تنسيق العباية</A>. وللفساتين جدولان: <A href="/blog/lawn-altarha-maa-alfustan">لون الطرحة</A> و<A href="/blog/lawn-alhitha-maa-alfustan">لون الحذاء</A>.</li>
            <li>اللون القريب من الوجه يتأثر ببشرتك، فقارن النتيجة مع <A href="/blog/alwan-almalabis-hasab-albashra">الألوان المناسبة لكل بشرة</A>.</li>
          </ul>
        )}
        <aside className="card">
          <h2>{t("جرّب الألوان على ملابسك", "Try the colors on your own clothes", "جرّب الألوان على لبسك")}</h2>
          <p>{t("أضف قطع دولابك إلى ستايليستي واختر المناسبة، وستجد ثلاثة أطقم متناسقة الألوان من ملابسك.", "Add your clothes to Stylisti, pick the occasion and get three color-matched outfits from what you own.", "ضيف قطع دولابك على ستايليستي واختار المناسبة، وهتلاقي تلات أطقم ألوانهم ماشية مع بعض من لبسك.")}</p>
          <A className="btn" href="/start">{t("أضف أول قطعة", "Add your first piece", "ضيف أول قطعة")}</A>
        </aside>
      </article>
    </div>
  );
}
