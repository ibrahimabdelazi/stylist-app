"use client";
import { usePathname } from "next/navigation";

const LINKS = [["/studio", "جرّب التنسيق"], ["/blog", "المدونة"], ["/shops", "للمحلات"]];

export default function SiteNav() {
  const path = usePathname();
  return <nav aria-label="القايمة">{LINKS.map(([href, name]) => <a key={href} href={href} aria-current={path.startsWith(href) && (path === href || path[href.length] === "/") ? "page" : undefined}>{name}</a>)}</nav>;
}
