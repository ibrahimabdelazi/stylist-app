"use client";
// شريط التنقل: تحت على الموبايل، وفوق على الكمبيوتر
import { usePathname } from "next/navigation";
import { A, useLang } from "./Lang";
import { barePath, type Text } from "@/lib/i18n";
import Icon, { Star, type IconName } from "./Icon";

const TABS: Array<{ href: string; name: Text; icon: IconName; also?: string[] }> = [
  { href: "/today", name: { ar: "اليوم", en: "Today", eg: "النهارده" }, icon: "home" },
  { href: "/wardrobe", name: { ar: "دولابي", en: "Wardrobe" }, icon: "hanger" },
  { href: "/style", name: { ar: "نسّق لي", en: "Style me", eg: "نسّقلي" }, icon: "hanger" },
  { href: "/store", name: { ar: "تسوّق", en: "Shop" }, icon: "bag" },
  { href: "/me", name: { ar: "ستايلي", en: "Me" }, icon: "user", also: ["/shop", "/friends"] },
];

export default function AppNav() {
  const path = barePath(usePathname()), { t } = useLang();
  return (
    <nav className="bottom" aria-label={t("القائمة", "Menu", "القايمة")}>
      <A className="navLogo" href="/today"><img src="/brand/stylisti-lockup.svg" alt={t("Stylisti، اليوم", "Stylisti, today", "Stylisti، النهارده")} width={122} height={40} /></A>
      {TABS.map((tab) => {
        const on = [tab.href, ...(tab.also ?? [])].some((h) => path === h || path.startsWith(`${h}/`));
        return (
          <A key={tab.href} href={tab.href} className={tab.href === "/style" ? "mid" : ""} aria-current={on ? "page" : undefined}>
            <span className="navIcon"><Icon name={tab.icon} size={tab.href === "/style" ? 28 : 24} width={on ? 2.2 : 1.7} />{tab.href === "/style" && <Star size={12} />}</span>
            {t(tab.name)}
          </A>
        );
      })}
    </nav>
  );
}
