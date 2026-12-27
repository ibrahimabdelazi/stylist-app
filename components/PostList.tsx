import type { Post } from "@/lib/blog";

export default function PostList({ posts, heading: Heading = "h2" }: { posts: Post[]; heading?: "h2" | "h3" }) {
  return (
    <ul className="postList">
      {posts.map((p) => (
        <li key={p.slug}>
          <a className="card postCard" href={`/blog/${p.slug}`}>
            <img src={p.cover} alt="" width={1200} height={630} loading="lazy" />
            <Heading>{p.title}</Heading>
            <p className="muted">{p.description}</p>
          </a>
        </li>
      ))}
    </ul>
  );
}
