import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const latest = posts.map((p) => p.updated).sort().at(-1);
  return [
    { url: absoluteUrl("/") },
    { url: absoluteUrl("/shops") },
    { url: absoluteUrl("/alwan") },
    { url: absoluteUrl("/blog"), lastModified: latest },
    ...posts.map((p) => ({ url: absoluteUrl(`/blog/${p.slug}`), lastModified: p.updated })),
  ];
}
