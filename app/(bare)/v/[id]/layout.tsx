import type { Metadata } from "next";

export const metadata: Metadata = { title: "ساعدني أختار طقم", description: "صوّت على الطقم اللي عاجبك. من غير تسجيل.", openGraph: { title: "ساعدني أختار طقم", description: "صوّت على الطقم اللي عاجبك. من غير تسجيل.", images: ["/blog/default.png"] }, robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
