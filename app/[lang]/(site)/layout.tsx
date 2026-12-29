import { A, CountrySelect, LangSelect, LangSwitch } from "@/components/Lang";
import SiteNav from "@/components/SiteNav";
import { tr, type Lang } from "@/lib/i18n";
import { brand } from "@/lib/site";

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang, t = tr(lang);
  return (
    <>
      <header className="site wrap">
        <A href="/"><img src="/brand/stylisti-lockup.svg" alt={t("Stylisti، الصفحة الرئيسية", "Stylisti, home page")} width={122} height={40} /></A>
        <SiteNav />
        <LangSwitch className="langSwitch" />
        <A className="btn secondary" href="/today">{t("ادخل دولابك", "My wardrobe")}</A>
      </header>
      <main className="site">{children}</main>
      <footer className="site"><div className="wrap">
        <b>{brand(lang)}</b>
        <A href="/studio">{t("جرّب التنسيق", "Outfit studio")}</A><A href="/alwan">{t("تنسيق الألوان", "Color matching")}</A><A href="/blog">{t("المدونة", "Blog")}</A><A href={t("/blog/malabis-hodoor-alfarah", "/blog/arab-wedding-guest-outfit")}>{t("ملابس الأفراح", "Wedding guests", "لبس الأفراح")}</A><A href={t("/blog/malabis-aldawam", "/blog/modest-work-outfits")}>{t("ملابس العمل", "Work outfits", "لبس الشغل")}</A><A href={t("/blog/malabis-ramadan", "/blog/what-to-wear-to-iftar")}>{t("ملابس رمضان", "Ramadan outfits", "لبس رمضان")}</A><A href="/shops">{t("للمحلات", "For shops")}</A><A href="/privacy">{t("الخصوصية", "Privacy")}</A>
        <label>{t("بلدك", "Your country")}<CountrySelect /></label>
        <label>{t("اللغة", "Language")}<LangSelect /></label>
      </div></footer>
    </>
  );
}
