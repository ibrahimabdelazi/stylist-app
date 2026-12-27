"use client";
import { use, useEffect, useState } from "react";
import Board, { toPiece } from "@/components/Board";
import TopBar from "@/components/TopBar";
import { getJson, sendJson } from "@/lib/client";
import type { Item } from "@/lib/types";

interface Saved { id: string; title: string; itemIds: string[]; items: Array<Item & { shopName?: string }> }

export default function SavedOutfit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [s, setS] = useState<Saved | null | undefined>(undefined); const [note, setNote] = useState("");
  useEffect(() => { getJson("/api/outfits").then((r) => setS(r.outfits?.find((o: Saved) => o.id === id) ?? null)); }, [id]);
  if (s === undefined) return <p className="muted" role="status">بنفتح الطقم...</p>;
  if (!s) return <><h1>الطقم ده مش موجود</h1><p>ممكن تكون مسحته، أو مسحت قطعة منه.</p><a className="btn" href="/me">ستايلي</a></>;
  const send = (action: string) => sendJson("/api/outfits", { action, itemIds: s.itemIds });
  const wear = async () => setNote((await send("wear")).error ?? "تمام، سجلنا إنك لبسته النهارده.");
  const remove = async () => { const r = await send("remove"); if (r.error) setNote(r.error); else location.href = "/me"; };
  return (
    <>
      <TopBar title={s.title} back="/me" />
      <Board pieces={s.items.map(toPiece)} prices />
      <p className="muted swapHint" role="status">{note || `${s.items.map((i) => i.name).join("، ")}.`}</p>
      <div className="row"><button className="btn" onClick={wear}>هلبسه</button><button className="btn secondary" onClick={remove}>شيله من المحفوظ</button></div>
      {s.items.filter((i) => i.shop).map((i) => <p key={i.id}>لسه ناقصك <a href={`/store/${i.id}`}>{i.name}</a> بـ {i.shop!.price} جنيه من {i.shopName}.</p>)}
    </>
  );
}
