import Board, { artPieces } from "./Board";
import type { Post } from "@/lib/blog";

export type PostSummary = Pick<Post, "slug" | "title" | "description" | "tag" | "look">;

export default function PostCard({ post }: { post: PostSummary }) {
  return (
    <a className="postCard" href={`/blog/${post.slug}`}>
      <span className="postPic"><Board pieces={artPieces(post.look)} label="" /><span className="tag">{post.tag}</span></span>
      <h3>{post.title}</h3>
    </a>
  );
}
