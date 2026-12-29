"use client";
// رأي الصحاب: لينك تصويت على الأطقم، يتبعت على واتساب
import { useEffect, useState } from "react";
import { A, useLang } from "./Lang";
import { getJson, sendJson } from "@/lib/client";

interface Mine { id: string; occasion: string; votes: number }

export default function AskFriends({ occasion, outfits }: { occasion: string; outfits: string[][] }) {
  const { t, to } = useLang();
  const [id, setId] = useState(""); const [mine, setMine] = useState<Mine[]>([]);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [copied, setCopied] = useState(false);
  useEffect(() => { getJson("/api/share").then((r) => setMine(r.shares ?? [])); }, []);

  async function create() {
    setBusy(true); setErr("");
    const r = await sendJson("/api/share", { occasion, outfits });
    setBusy(false);
    if (r.error) setErr(r.error); else setId(r.id);
  }
  const url = id ? location.origin + to(`/v/${id}`) : "";
  const copy = () => navigator.clipboard.writeText(url).then(() => setCopied(true), () => setErr(t("تعذّر نسخ الرابط. انسخه من الخانة في الأعلى.", "We couldn't copy the link. Copy it from the box above.", "معرفناش ننسخ الرابط. انسخه من الخانة اللي فوق.")));

  if (outfits.length < 2) return mine.length ? (
    <div className="card">
      <b>{t("تصويتات مفتوحة", "Open polls", "تصويتات شغالة")}</b>
      {mine.map((m) => <div key={m.id}><A href={`/v/${m.id}`}>{m.occasion}</A> <span className="muted">({m.votes ? t(`عدد الأصوات: ${m.votes}`, `Votes: ${m.votes}`) : t("لا أصوات بعد", "No votes yet", "لسه مفيش أصوات")})</span></div>)}
    </div>
  ) : null;
  return (
    <div className="card">
      {!id ? (
        <>
          <p style={{ marginTop: 0 }}>{t("محتار؟ أرسل الأطقم إلى أصدقائك ليصوّتوا بدون تسجيل.", "Can't decide? Send the outfits to your friends. They can vote without signing up.", "محتار؟ ابعت الأطقم لأصحابك يصوّتوا من غير تسجيل.")}</p>
          <button className="btn" onClick={create} disabled={busy}>{t("خذ رأي أصدقائك", "Ask your friends", "خد رأي أصحابك")}</button>
          <p className="muted" style={{ marginBottom: 0 }}>{t("من يفتح الرابط يرى هذه الأطقم فقط، ولا يرى دولابك. وينتهي الرابط بعد 48 ساعة.", "Anyone with the link sees these outfits only, not your wardrobe. It expires after 48 hours.", "اللي يفتح الرابط هيشوف الأطقم دي بس، ومش هيشوف دولابك. والرابط بينتهي بعد 48 ساعة.")}</p>
        </>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          <b>{t("الرابط جاهز", "Your link is ready")}</b>
          <input readOnly dir="ltr" value={url} aria-label={t("رابط التصويت", "Poll link")} onFocus={(e) => e.target.select()} />
          <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(t(`محتار ماذا ألبس، ساعدني أختار: ${url}`, `Help me pick what to wear: ${url}`, `محتار ألبس إيه، ساعدني أختار: ${url}`))}`} target="_blank" rel="noopener noreferrer">{t("أرسله على واتساب", "Send on WhatsApp", "ابعته على واتساب")}</a>
          <button className="btn secondary" onClick={copy}>{copied ? t("تم النسخ", "Copied", "اتنسخ") : t("انسخ الرابط", "Copy link")}</button>
          <A href={`/v/${id}`}>{t("شاهد النتيجة", "See the results", "شوف النتيجة")}</A>
        </div>
      )}
      {err && <p className="error" role="alert">{err}</p>}
    </div>
  );
}
