"use client";
import { A, useLang } from "@/components/Lang";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import TopBar from "@/components/TopBar";
import { getJson, sendJson } from "@/lib/client";
import type { Message } from "@/lib/friends";

interface Friend { id: string; name: string; unread: number; last: { kind: Message["kind"]; text?: string; mine: boolean } | null }
interface Data { demo: boolean; name: string; friends: Friend[]; error?: string }

export default function Friends() {
  const { t, to } = useLang();
  const [d, setD] = useState<Data | null>(null); const [name, setName] = useState(""); const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [copied, setCopied] = useState(false);
  useEffect(() => { getJson("/api/friends").then((r) => { setD(r); setName(r.name ?? ""); }); }, []);
  async function invite() {
    setBusy(true); setErr("");
    const r = await sendJson("/api/friends", { name });
    setBusy(false); setCopied(false);
    if (r.error) setErr(r.error); else setLink(location.origin + to(`/f/${r.id}`));
  }
  const copy = () => navigator.clipboard.writeText(link).then(() => setCopied(true), () => setErr(t("لم نتمكن من نسخ الرابط. انسخه من الخانة بالأعلى.", "We couldn't copy the link. Copy it from the box above.")));
  const last = (f: Friend) => {
    if (!f.last) return t("ابدأ الكلام", "Say hello");
    const what = { text: f.last.text ?? "", outfits: t("طقم للنقاش", "An outfit to talk about"), plan: t("أطقم مرشحة", "Outfit picks"), ask: t("طلب التنسيق من الدولاب", "Asked to style from the wardrobe") }[f.last.kind];
    return f.last.mine ? `${t("أنت", "You")}: ${what}` : what;
  };

  if (!d) return <p className="muted" role="status">{t("نفتح أصدقاءك...", "Opening your friends...")}</p>;
  if (d.error) return <p className="error" role="alert">{d.error}</p>;
  return (
    <>
      <TopBar title={t("أصدقائي", "Friends")} back="/me" />
      {d.demo ? (
        <div className="card"><p style={{ marginTop: 0 }}>{t("أنت الآن في الدولاب التجريبي الذي يراه الجميع. أنشئ دولابك أولًا ثم أضف أصدقاءك.", "You're in the sample wardrobe, which everyone shares. Create your own first, then add friends.")}</p><A className="btn" href="/start">{t("أنشئ دولابك", "Create your wardrobe")}</A></div>
      ) : (
        <>
          {d.friends.length > 0 && <div className="friends">{d.friends.map((f) => (
            <A className="line" key={f.id} href={`/friends/${f.id}`}><i className="avatar" aria-hidden="true">{[...f.name][0]}</i><span><b><bdi>{f.name}</bdi></b><small><bdi>{last(f)}</bdi></small></span>{f.unread > 0 && <em className="badge" aria-label={t(`رسائل جديدة: ${f.unread}`, `New messages: ${f.unread}`)}>{f.unread}</em>}<Icon name="next" size={18} /></A>
          ))}</div>}
          <div className="card">
            <b>{t("أضف صديقًا", "Add a friend")}</b>
            {!link ? (
              <>
                <p className="muted">{t("نجهز لك رابط دعوة ترسله إليه. عندما يقبله تتحدثان عن الأطقم هنا، ويرشّح كل منكما للآخر ما يلبسه.", "We'll make an invite link for you to send. Once they accept, you can talk outfits here and pick what each other should wear.")}</p>
                <label>{t("اسمك كما يراه صديقك", "Your name, as your friend sees it")}<input value={name} maxLength={30} autoComplete="given-name" onChange={(e) => setName(e.target.value)} /></label>
                <button className="btn" style={{ marginTop: 12 }} disabled={busy || !name.trim()} onClick={invite}>{t("جهّز رابط الدعوة", "Make an invite link")}</button>
              </>
            ) : (
              <div className="stack" style={{ marginTop: 8 }}>
                <input readOnly dir="ltr" value={link} aria-label={t("رابط الدعوة", "Invite link")} onFocus={(e) => e.target.select()} />
                <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(t(`لنختر أطقمنا معًا على ستايليستي: ${link}`, `Let's pick our outfits together on Stylisti: ${link}`))}`} target="_blank" rel="noopener noreferrer">{t("أرسله على واتساب", "Send on WhatsApp")}</a>
                <button className="btn secondary" onClick={copy}>{copied ? t("تم النسخ", "Copied") : t("انسخ الرابط", "Copy link")}</button>
                <p className="muted" style={{ margin: 0 }}>{t("الرابط لصديق واحد وينتهي بعد 7 أيام.", "The link works for one friend and expires after 7 days.")} <button className="link" onClick={() => setLink("")}>{t("دعوة صديق آخر", "Invite someone else")}</button></p>
              </div>
            )}
            {err && <p className="error" role="alert">{err}</p>}
          </div>
        </>
      )}
    </>
  );
}
