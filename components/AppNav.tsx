"use client";
// شريط التنقل: تحت على الموبايل، وفوق على الكمبيوتر
import { usePathname } from "next/navigation";
import Icon, { Star, type IconName } from "./Icon";

const TABS: Array<{ href: string; name: string; icon: IconName; also?: string[] }> = [
  { href: "/today", name: "النهارده", icon: "home" },
  { href: "/wardrobe", name: "دولابي", icon: "hanger" },
  { href: "/style", name: "نسّقلي", icon: "hanger" },
  { href: "/store", name: "تسوق", icon: "bag" },
  { href: "/me", name: "ستايلي", icon: "user", also: ["/shop"] },
];

export default function AppNav() {
  const path = usePathname();
  return (
    <nav className="bottom" aria-label="القايمة">
      <a className="navLogo" href="/today"><img src="/brand/stylisti-lockup.svg" alt="Stylisti، النهارده" width={122} height={40} /></a>
      {TABS.map((t) => {
        const on = [t.href, ...(t.also ?? [])].some((h) => path === h || path.startsWith(`${h}/`));
        return (
          <a key={t.href} href={t.href} className={t.href === "/style" ? "mid" : ""} aria-current={on ? "page" : undefined}>
            <span className="navIcon"><Icon name={t.icon} size={t.href === "/style" ? 28 : 24} width={on ? 2.2 : 1.7} />{t.href === "/style" && <Star size={12} />}</span>
            {t.name}
          </a>
        );
      })}
    </nav>
  );
}
