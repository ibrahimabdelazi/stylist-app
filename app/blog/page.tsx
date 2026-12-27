import type { Metadata } from "next";
import PostList from "@/components/PostList";
import { getPosts } from "@/lib/blog";

const title = "مدونة ستايليستي: تنسيق الملابس لكل مناسبة";
const description = "مقالات عملية عن تنسيق الملابس للرجال والنساء في مصر: الألوان، وملابس الأفراح ومقابلات العمل والعزاء، والقطع الأساسية في الدولاب.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/blog" },
  openGraph: { title, description, url: "/blog", locale: "ar_EG", type: "website", images: ["/blog/default.png"] },
};

export default function Blog() {
  return (
    <>
      <h1>مدونة ستايليستي</h1>
      <p>أدلة عملية تساعدك على اختيار ملابسك بحسب المناسبة، بالاعتماد على ما لديك في الدولاب أولًا.</p>
      <PostList posts={getPosts()} />
    </>
  );
}
