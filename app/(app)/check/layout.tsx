import type { Metadata } from "next";

export const metadata: Metadata = { title: "أشتريها ولا لأ؟", robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
