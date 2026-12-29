import type { Metadata } from "next";
import { tr, type Lang } from "@/lib/i18n";
import { defaultCover } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = (await params).lang as Lang, t = tr(lang);
  const title = t("دعوة من صديق", "An invite from a friend", "دعوة من صاحبك"), description = t("تحدثا عن الأطقم داخل ستايليستي، وليقترح كل منكما على الآخر ما يلبسه.", "Talk outfits inside Stylisti and pick what the other should wear.", "اتكلموا عن الأطقم جوه ستايليستي، وكل واحد يقترح على التاني يلبس إيه.");
  return { title, description, openGraph: { title, description, images: [defaultCover(lang)] }, robots: { index: false, follow: false } };
}

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
