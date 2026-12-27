import type { Metadata } from "next";
import HomeStart from "@/components/HomeStart";
import PostList from "@/components/PostList";
import { getPosts } from "@/lib/blog";
import { absoluteUrl, jsonLd, SITE_NAME, SITE_NAME_AR } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const org = { "@type": "Organization", "@id": absoluteUrl("/#org"), name: SITE_NAME, alternateName: SITE_NAME_AR, url: absoluteUrl("/"), logo: absoluteUrl("/icons/icon-512.png") };
  const site = { "@type": "WebSite", name: SITE_NAME, alternateName: SITE_NAME_AR, url: absoluteUrl("/"), inLanguage: "ar", publisher: { "@id": org["@id"] } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@graph": [org, site] })} />
      <HomeStart />
      <h2>من المدونة</h2>
      <PostList posts={getPosts().slice(0, 3)} heading="h3" />
      <a href="/blog">كل المقالات</a>
    </>
  );
}
