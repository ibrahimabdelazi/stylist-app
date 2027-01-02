import { tr, type Lang } from "@/lib/i18n";
import { siteMeta } from "@/lib/site";

export const generateMetadata = siteMeta("/privacy", { ar: "الخصوصية", en: "Privacy" },
  { ar: "البيانات التي يحفظها ستايليستي عنك، وأين تذهب، وكيف تحذفها.", en: "What Stylisti stores about you, where it goes and how to delete it." });

// السيرفر الخاص والنسخ الاحتياطية في نسخة Docker بس، مش على Vercel (المتغير في Dockerfile)
const ON_SERVER = process.env.STYLISTI_SERVER === "1";

export default async function Privacy({ params }: { params: Promise<{ lang: string }> }) {
  const t = tr((await params).lang as Lang);
  return (
    <article className="post reading">
      <h1>{t("الخصوصية", "Privacy")}</h1>
      <p>{t("ستايليستي ما زال نسخة تجريبية بدون تسجيل دخول. هذه هي البيانات التي نحفظها، وفيما نستخدمها.", "Stylisti is still a trial version with no sign-in. This is the data we store and what we use it for.")}</p>
      <h2>{t("ما نحفظه", "What we store")}</h2>
      <ul>
        <li>{t("صور قطعك وبياناتها: الاسم والنوع واللون ودرجة الرسمية. صورك لا تفتح إلا من متصفحك، أو لمن ترسل إليه طقمًا أو تسمح له بتنسيق دولابك.", "Photos of your pieces and their details: name, type, color and how dressy they are. Your photos open only in your browser, or for people you send an outfit to or let style you.")}</li>
        <li>{t("إجاباتك عن الستايل والمقاسات والألوان والبلد، والمناسبات التي تكتبها، والأطقم التي حفظتها أو لبستها أو قلت رأيك فيها، وآخر أطقم اقترحناها لك، وعدد مرات استخدامك للتعرف التلقائي.", "Your answers about style, sizes, colors and country, the events you enter, the outfits you saved, wore or rated, the last ones we suggested, and how often you used automatic recognition.")}</li>
        <li>{t("رقم عشوائي في ملفات تعريف الارتباط (الكوكيز) لنعرف دولابك من المتصفح نفسه. إذا حذفت الكوكيز فلن نستطيع إعادة دولابك إليك.", "A random number in a cookie, so we can recognize your wardrobe in the same browser. If you delete the cookie, we can't bring your wardrobe back.")}</li>
        <li>{t("نقترح بلدك وطريقة الكلام من توقيت جهازك ولغته، لا من موقعك. ويُحفظ ما تختاره على جهازك، ويمكنك تغييره في أي وقت.", "We suggest your country and wording from your device's time zone and language, not your location. What you choose is kept on your device and you can change it at any time.")}</li>
        <li>{t("إذا كان عندك محل: اسمه وبلده وعنوانه ورقمه ورابطه ومنتجاته، وهذه تظهر للعملاء بعد أن نراجع المحل ونوافق عليه.", "If you have a shop: its name, country, address, phone, link and products. Customers can see these once we review and approve the shop.")}</li>
      </ul>
      {ON_SERVER && <>
        <h2>{t("أين تُحفظ بياناتك", "Where your data is kept")}</h2>
        <p>{t("بياناتك وصورك محفوظة على خادم خاص، ومن يديره يستطيع الوصول إليها. ونأخذ نسخة احتياطية كل يوم ونحتفظ بها نحو أسبوع، لذلك قد يبقى فيها ما تحذفه خلال هذه المدة، ومنه المحادثات بعد إلغاء الصداقة.", "Your data and photos are kept on a private server, and whoever runs it can access them. We make a backup every day and keep it for about a week, so what you delete may stay in the backups for that time, including chats after you remove a friend.")}</p>
      </>}
      <h2>{t("أين تذهب صورك", "Where your photos go")}</h2>
      <p>{t("إزالة خلفية الصورة تتم على جهازك. وعندما يعمل التعرف التلقائي، تُرسل الصورة إلى خدمة Claude من شركة Anthropic للتعرف على القطعة، وتُرسل إليها أسماء القطع وأنواعها وألوانها ودرجة رسميتها والمناسبة وبلدك لاختيار الأطقم.", "Backgrounds are removed on your device. When automatic recognition is on, the photo is sent to Anthropic's Claude service to recognize the piece, and the names, types, colors and dressiness of your pieces, the occasion and your country are sent to it to pick outfits.")}</p>
      <h2>{t("ما تراه المحلات", "What shops see")}</h2>
      <p>{t("أعداد فقط: كم مرة ظهر المنتج، وكم شخصًا حفظه أو فتح مكان الشراء. لا ترى المحلات دولابك ولا صورك ولا بياناتك.", "Numbers only: how often a product was shown, and how many people saved it or opened where to buy it. Shops don't see your wardrobe, photos or details.")}</p>
      <h2>{t("رأي الأصدقاء", "Asking friends")}</h2>
      <p>{t("من لديه الرابط يرى الأطقم التي أرسلتها فقط. وينتهي الرابط بعد 48 ساعة.", "Anyone with the link sees only the outfits you sent. The link expires after 48 hours.")}</p>
      <h2>{t("أصدقاؤك والمحادثات", "Friends and chats")}</h2>
      <p>{t("نحفظ الاسم الذي تكتبه لأصدقائك ورسائلك والأطقم التي ترسلها، ويراها الصديق الذي تحدثه فقط. الرسائل ليست مشفرة، فمن يدير الخادم يستطيع الوصول إليها. لا يرى صديقك قطع دولابك لينسّق لك إلا إذا سمحت له، ويمكنك إلغاء الإذن في أي وقت. وإلغاء الصداقة يحذف المحادثة عندكما معًا.", "We store the name you give your friends, your messages and the outfits you send. Only the friend you're talking to sees them. Messages aren't encrypted, so whoever runs the server can access them. A friend sees your pieces to style you only if you allow it, and you can turn that off at any time. Removing a friend deletes the chat for both of you.")}</p>
      <h2>{t("كيف تحذف بياناتك", "How to delete your data")}</h2>
      <p>{t("يمكنك حذف أي قطعة من صفحتها في الدولاب، وأي طقم من المحفوظ. عند حذف قطعة صوّرتها نحذف صورتها أيضًا، ونزيلها من الأطقم التي أرسلتها لأصدقائك. والصور التي ترفعها ولا تحفظها في دولابك نحذفها بعد يوم أو أكثر.", "You can delete any piece from its page in your wardrobe and any outfit from your saved list. When you delete a piece you photographed, we delete its photo too and remove it from outfits you sent to friends. Photos you upload but don't save to your wardrobe are deleted after a day or more.")}</p>
      <p>{t("ولحذف كل شيء مرة واحدة، افتح صفحة «ستايلي» واضغط «احذف كل بياناتي». نحذف دولابك وصورك وأطقمك ومناسباتك وتفضيلاتك ومحادثاتك، ولا يمكن إعادتها. ونحتفظ بأعداد الاستخدام والتصويت بدون ما يربطها بك. وإذا كان عندك محل فلا يُحذف من هنا، ويمكنك حذف منتجاته من صفحة المحل.", "To delete everything at once, open My style and tap Delete all my data. We delete your wardrobe, photos, outfits, events, preferences and chats, and they can't be restored. We keep usage and vote counts with nothing linking them to you. If you have a shop, it isn't deleted from here, but you can delete its products from the shop page.")}</p>
    </article>
  );
}
