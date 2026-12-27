import type { Metadata } from "next";

export const metadata: Metadata = { title: "لوحة المحل", robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
