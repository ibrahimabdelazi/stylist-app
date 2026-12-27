import type { Metadata } from "next";

export const metadata: Metadata = { title: "النهارده", robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
