import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "سجّل محلك وضيف منتجاتك",
  description: "عندك محل لبس أو إكسسوارات في مصر؟ ضيف منتجاتك على ستايليستي مجانًا لفترة محدودة، وتظهر للعملاء لما تكمّل طقم عندهم.",
  alternates: { canonical: "/shop" },
};

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
