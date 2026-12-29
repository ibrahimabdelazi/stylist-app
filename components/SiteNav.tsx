"use client";
import { usePathname } from "next/navigation";
import { A, useLang } from "./Lang";
import { barePath, type Text } from "@/lib/i18n";

const LINKS: Array<[string, Text]> = [["/studio", { ar: "جرّب التنسيق", en: "Outfit studio" }], ["/blog", { ar: "المدونة", en: "Blog" }], ["/shops", { ar: "للمحلات", en: "For shops" }]];

export default function SiteNav() {
  const path = barePath(usePathname()), { t } = useLang();
  return <nav aria-label={t("القائمة", "Menu", "القايمة")}>{LINKS.map(([href, name]) => <A key={href} href={href} aria-current={path.startsWith(href) && (path === href || path[href.length] === "/") ? "page" : undefined}>{t(name)}</A>)}</nav>;
}
