"use client";
import { A, useLang } from "@/components/Lang";
import { use, useEffect, useState } from "react";
import Board, { toPiece } from "@/components/Board";
import SendToFriend from "@/components/SendToFriend";
import TopBar from "@/components/TopBar";
import { getJson, sendJson } from "@/lib/client";
import { money } from "@/lib/countries";
import { comma } from "@/lib/i18n";
import type { Item } from "@/lib/types";

interface Saved { id: string; occasion: string; title: string; itemIds: string[]; items: Array<Item & { shopName?: string }> }

export default function SavedOutfit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params), { t, lang, to } = useLang();
  const [s, setS] = useState<Saved | null | undefined>(undefined); const [note, setNote] = useState("");
  useEffect(() => { getJson("/api/outfits").then((r) => setS(r.outfits?.find((o: Saved) => o.id === id) ?? null)); }, [id]);
  if (s === undefined) return <p className="muted" role="status">{t("نفتح الطقم...", "Opening the outfit...", "بنفتح الطقم...")}</p>;
  if (!s) return <><h1>{t("هذا الطقم غير موجود", "This outfit isn't here", "الطقم ده مش موجود")}</h1><p>{t("ربما حذفته، أو حذفت قطعة منه.", "You may have removed it, or one of its pieces.", "ممكن تكون حذفته، أو حذفت قطعة منه.")}</p><A className="btn" href="/me">{t("ستايلي", "My style")}</A></>;
  const send = (action: string) => sendJson("/api/outfits", { action, itemIds: s.itemIds });
  const wear = async () => setNote((await send("wear")).error ?? t("سجّلنا أنك لبسته اليوم.", "Noted, you're wearing it today.", "سجّلنا إنك لبسته النهارده."));
  const remove = async () => { const r = await send("remove"); if (r.error) setNote(r.error); else location.href = to("/me"); };
  return (
    <>
      <TopBar title={s.title} back="/me" />
      <Board pieces={s.items.map(toPiece)} prices />
      <p className="muted swapHint" role="status">{note || `${comma(lang, s.items.map((i) => i.name))}.`}</p>
      <div className="row"><button className="btn" onClick={wear}>{t("اخترت هذا", "I'll wear it", "هلبسه")}</button><button className="btn secondary" onClick={remove}>{t("احذفه من المحفوظ", "Remove from saved", "شيله من المحفوظ")}</button></div>
      {s.items.filter((i) => i.shop).map((i) => <p key={i.id}>{t("ينقصك:", "Still missing:", "ناقصك:")} <A href={`/store/${i.id}`}>{i.name}</A>{t("، ", ", ")}{money(i.shop!.price, i.shop!.currency!, lang)}{t("، من ", ", from ")}{i.shopName}.</p>)}
      <SendToFriend occasion={s.occasion} outfit={s.itemIds} />
    </>
  );
}
