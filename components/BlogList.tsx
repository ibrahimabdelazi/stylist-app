"use client";
import { useState } from "react";
import { useLang } from "./Lang";
import PostCard, { type PostSummary } from "./PostCard";

export default function BlogList({ posts }: { posts: PostSummary[] }) {
  const { t: say } = useLang(), [tag, setTag] = useState("");
  return (
    <>
      <div className="chips">{["", ...new Set(posts.map((p) => p.tag))].map((t) => <button key={t} className={`chip ${tag === t ? "on" : ""}`} aria-pressed={tag === t} onClick={() => setTag(t)}>{t || say("الكل", "All")}</button>)}</div>
      <div className="three">{posts.map((p) => <div key={p.slug} hidden={!!tag && p.tag !== tag}><PostCard post={p} /></div>)}</div>
    </>
  );
}
