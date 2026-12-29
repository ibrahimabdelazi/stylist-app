import type { Metadata } from "next";
import { tr, type Lang } from "@/lib/i18n";
import { defaultCover } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = (await params).lang as Lang, t = tr(lang);
  const title = t("ساعدني أختار طقمًا", "Help me pick an outfit", "ساعدني أختار طقم"), description = t("صوّت للطقم الذي يعجبك، بدون تسجيل.", "Vote for the outfit you like. No sign-up.", "صوّت للطقم اللي يعجبك، من غير تسجيل.");
  return { title, description, openGraph: { title, description, images: [defaultCover(lang)] }, robots: { index: false, follow: false } };
}

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
