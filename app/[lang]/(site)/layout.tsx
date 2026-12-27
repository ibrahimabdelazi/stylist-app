import { A, CountrySelect, LangSwitch } from "@/components/Lang";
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
        <A href="/studio">{t("جرّب التنسيق", "Outfit studio")}</A><A href="/blog">{t("المدونة", "Blog")}</A><A href="/shops">{t("للمحلات", "For shops")}</A><A href="/privacy">{t("الخصوصية", "Privacy")}</A>
        <label>{t("بلدك", "Your country")}<CountrySelect /></label>
      </div></footer>
    </>
  );
}
