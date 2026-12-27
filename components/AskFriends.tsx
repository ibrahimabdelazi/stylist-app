"use client";
// رأي الصحاب: لينك تصويت على الأطقم، يتبعت على واتساب
import { useEffect, useState } from "react";

interface Mine { id: string; occasion: string; votes: number }

export default function AskFriends({ occasion, outfits }: { occasion: string; outfits: string[][] }) {
  const [id, setId] = useState(""); const [mine, setMine] = useState<Mine[]>([]);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [copied, setCopied] = useState(false);
  useEffect(() => { fetch("/api/share").then((r) => r.json()).then((r) => setMine(r.shares)).catch(() => {}); }, []);

  async function create() {
    setBusy(true); setErr("");
    const r = await fetch("/api/share", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ occasion, outfits }) }).then((r) => r.json()).catch(() => ({ error: "حصلت مشكلة في الاتصال. جرّب تاني." }));
    setBusy(false);
    if (r.error) setErr(r.error); else setId(r.id);
  }
  const url = id ? `${location.origin}/v/${id}` : "";
  const copy = () => navigator.clipboard.writeText(url).then(() => setCopied(true), () => setErr("معرفناش ننسخ اللينك. انسخه بإيدك من فوق."));

  if (outfits.length < 2) return mine.length ? (
    <div className="card">
      <b>تصويتات شغالة</b>
      {mine.map((m) => <div key={m.id}><a href={`/v/${m.id}`}>{m.occasion}</a> <span className="muted">({m.votes ? `عدد الأصوات: ${m.votes}` : "لسه مفيش أصوات"})</span></div>)}
    </div>
  ) : null;
  return (
    <div className="card">
      {!id ? (
        <>
          <p style={{ marginTop: 0 }}>محتار؟ ابعت الأطقم لصحابك يصوّتوا من غير تسجيل.</p>
          <button className="btn" onClick={create} disabled={busy}>خد رأي صحابك</button>
          <p className="muted" style={{ marginBottom: 0 }}>اللي معاه اللينك هيشوف الأطقم دي بس، مش دولابك. واللينك بينتهي بعد 48 ساعة.</p>
        </>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          <b>اللينك جاهز</b>
          <input readOnly dir="ltr" value={url} aria-label="لينك التصويت" onFocus={(e) => e.target.select()} />
          <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(`محتار ألبس إيه، ساعدني أختار: ${url}`)}`} target="_blank" rel="noopener noreferrer">ابعته على واتساب</a>
          <button className="btn secondary" onClick={copy}>{copied ? "اتنسخ" : "انسخ اللينك"}</button>
          <a href={`/v/${id}`}>شوف النتيجة</a>
        </div>
      )}
      {err && <p className="error" role="alert">{err}</p>}
    </div>
  );
}
