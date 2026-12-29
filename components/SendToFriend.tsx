"use client";
// إرسال الطقم لصاحب جوه التطبيق، والكلام عليه يكمل في الشات
import { useEffect, useState } from "react";
import { A, useLang } from "./Lang";
import { getJson, sendJson } from "@/lib/client";

export default function SendToFriend({ occasion, outfit, all = [] }: { occasion: string; outfit: string[]; all?: string[][] }) {
  const { t } = useLang();
  const [friends, setFriends] = useState<Array<{ id: string; name: string }> | null>(null); const [every, setEvery] = useState(false);
  const [sent, setSent] = useState<{ id: string; name: string } | null>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  useEffect(() => { getJson("/api/friends").then((r) => setFriends(r.friends ?? [])); }, []);
  const key = outfit.join(); useEffect(() => setSent(null), [key, every]);
  if (!friends) return null;
  async function send(f: { id: string; name: string }) {
    setBusy(true); setErr("");
    const r = await sendJson(`/api/friends/${f.id}`, { kind: "outfits", occasion, looks: every ? all : [outfit] });
    setBusy(false);
    if (r.error) setErr(r.error); else setSent(f);
  }
  return (
    <div className="card">
      <b>{t("تحدث مع صديقك عنه هنا", "Talk it over with a friend here", "اتكلم مع صاحبك عنه هنا")}</b>
      {!friends.length ? <p style={{ marginBottom: 0 }}>{t("أضف صديقك وأرسل إليه الطقم، وأكملا الحديث في محادثة خاصة.", "Add a friend, send them the outfit and keep talking about it in a private chat.", "ضيف صاحبك وابعتله الطقم، وكمّلوا الكلام في محادثة بينكم.")} <A href="/friends">{t("أضف صديقًا", "Add a friend", "ضيف صاحبك")}</A></p> : (
        <>
          {all.length > 1 && <div className="segments"><button aria-pressed={!every} onClick={() => setEvery(false)}>{t("هذا الطقم", "This outfit", "الطقم ده")}</button><button aria-pressed={every} onClick={() => setEvery(true)}>{t("كل الأطقم ليختار", "All, let them pick", "كل الأطقم ويختار هو")}</button></div>}
          <div className="chips" style={{ marginTop: 12 }}>{friends.map((f) => <button key={f.id} className="chip" disabled={busy} onClick={() => send(f)}>{t(`أرسل إلى ${f.name}`, `Send to ${f.name}`, `ابعت لـ${f.name}`)}</button>)}</div>
        </>
      )}
      {sent && <p role="status" style={{ marginBottom: 0 }}>{t(`وصل إلى ${sent.name}.`, `Sent to ${sent.name}.`, `وصل لـ${sent.name}.`)} <A href={`/friends/${sent.id}`}>{t("افتح المحادثة", "Open the chat")}</A></p>}
      {err && <p className="error" role="alert">{err}</p>}
    </div>
  );
}
