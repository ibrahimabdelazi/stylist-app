"use client";
// اللغة والبلد لكل المكونات، ولينكات بتفضل على نفس اللغة
import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { getCountry, onCountry, setCountry } from "@/lib/client";
import { ARAB, countryName, money, otherCountries, samplePrice, currencyOf } from "@/lib/countries";
import { barePath, DEFAULT_CTX, to, tr, type Lang } from "@/lib/i18n";

const Current = createContext<Lang>("ar");
export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Current.Provider value={lang}>{children}</Current.Provider>;
}
export function useLang() {
  const lang = useContext(Current);
  return useMemo(() => ({ lang, t: tr(lang), to: (path: string) => to(lang, path) }), [lang]);
}

/** null وقت البناء على السيرفر، وبعدها بلد العميل. */
export const useCountry = () => useSyncExternalStore(onCountry, getCountry, () => null);

/** لينك جوه الموقع بنفس لغة الصفحة. */
export function A({ href, ...rest }: React.ComponentProps<"a"> & { href: string }) {
  const { lang } = useLang();
  return <a href={href.startsWith("/") ? to(lang, href) : href} {...rest} />;
}

export function LangSwitch({ className }: { className?: string }) {
  const { lang } = useLang(), other: Lang = lang === "en" ? "ar" : "en", path = barePath(usePathname());
  // المقال ليه لينك مختلف في كل لغة، ومكتوب في بيانات الصفحة. لو مش مترجم بنروح للمدونة
  const go = (e: React.MouseEvent) => {
    const twin = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${other}"]`);
    if (!twin && location.search + location.hash === "") return;
    e.preventDefault();
    location.href = (twin ? new URL(twin.href).pathname : to(other, path)) + location.search + location.hash;
  };
  return <a className={className} href={to(other, path.startsWith("/blog/") ? "/blog" : path)} lang={other} hrefLang={other} onClick={go}>{other === "en" ? "English" : "العربية"}</a>;
}

/** قايمة الدول: العربية الأول، وبعدها باقي العالم. بتتملي في المتصفح بس، لأن أسامي الدول وترتيبها بيختلفوا بينه وبين السيرفر. */
export function CountrySelect({ value, onChange }: { value?: string; onChange?: (code: string) => void }) {
  const { lang, t } = useLang(), current = useCountry();
  return (
    <select value={value ?? current ?? ""} onChange={(e) => (onChange ?? setCountry)(e.target.value)}>
      {!current ? <option value="" /> : <>
      <optgroup label={t("الدول العربية", "Arab countries")}>{ARAB.map((c) => <option key={c} value={c}>{countryName(c, lang)}</option>)}</optgroup>
      <optgroup label={t("باقي دول العالم", "Rest of the world")}>{otherCountries(lang).map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</optgroup>
      </>}
    </select>
  );
}

/** سعر منتج تجريبي في صفحات الموقع، بعملة بلد الزائر. */
export function SamplePrice({ egp }: { egp: number }) {
  const { lang } = useLang(), p = samplePrice(egp, currencyOf(useCountry() ?? (lang === "en" ? "US" : DEFAULT_CTX.country)));
  return <>{money(p.price, p.currency, lang)}</>;
}
