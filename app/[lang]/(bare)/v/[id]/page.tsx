"use client";
import { A, useLang } from "@/components/Lang";
import { use, useEffect, useState } from "react";
import Board from "@/components/Board";
import { api } from "@/lib/client";
import { comma } from "@/lib/i18n";
import type { ShareView } from "@/lib/share";

export default function Vote({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params), { t, lang } = useLang();
  const [s, setS] = useState<ShareView | null>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  async function call(init?: RequestInit) {
    setBusy(true); setErr("");
    const r = await api(`/api/share/${id}`, init);
    setBusy(false);
    if (r.error) setErr(r.error); else setS(r);
  }
  useEffect(() => { call(); }, [id]);
  const choose = (choice: number) => call({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ choice }) });

  if (!s) return err ? <><h1>{t("لم نجد التصويت", "We can't find this poll")}</h1><p>{err}</p><A className="btn" href="/">{t("الصفحة الرئيسية", "Home page")}</A></> : <p className="muted">{t("نفتح الأطقم...", "Opening the outfits...")}</p>;
  const total = s.counts?.reduce((a, b) => a + b, 0) ?? 0;
  return (
    <>
      <h1>{s.mine ? t("رأي أصدقائك", "What your friends think") : t("ساعدني أختار", "Help me choose")}</h1>
      <p className="muted">
        {t("المناسبة", "Occasion")}: {s.occasion}. {s.mine ? (total ? t(`عدد الأصوات: ${total}.`, `Votes: ${total}.`) : t("لم يصوّت أحد بعد.", "No votes yet.")) : s.myVote === null ? t("اختر الطقم الذي يعجبك أكثر.", "Pick the outfit you like most.") : t("وصل صوتك، ويمكنك تغييره.", "Your vote is in. You can change it.")}
      </p>
      {s.outfits.map((o, i) => (
        <div className={`card outfitCard vote ${s.myVote === i ? "on" : ""}`} key={i}>
          <h2>{t("طقم", "Outfit")} {i + 1}</h2>
          <Board pieces={o.map((p, j) => ({ id: String(j), category: p.category, name: p.name, src: `/api/share/${id}/img?o=${i}&i=${j}` }))} />
          <p className="muted">{comma(lang, o.map((p) => p.name))}.</p>
          {s.counts && (
            <>
              <div className="bar"><i style={{ width: `${total ? (s.counts[i] / total) * 100 : 0}%` }} /></div>
              <div className="muted">{t("الأصوات", "Votes")}: {s.counts[i]}</div>
            </>
          )}
          {!s.mine && <button className={s.myVote === i ? "btn" : "btn secondary"} style={{ marginTop: 12 }} aria-pressed={s.myVote === i} disabled={busy} onClick={() => choose(i)}>{s.myVote === i ? t("هذا اختيارك", "Your pick") : t("اختر هذا", "Pick this one")}</button>}
        </div>
      ))}
      {err && <p className="error" role="alert">{err}</p>}
      {s.mine
        ? <button className="btn secondary" onClick={() => call()} disabled={busy}>{t("حدّث النتيجة", "Refresh results")}</button>
        : <div className="card"><p style={{ marginTop: 0 }}>{t("تريد أطقمًا من دولابك أنت؟", "Want outfits from your own wardrobe?")}</p><A className="btn" href="/start">{t("أنشئ دولابك", "Create your wardrobe")}</A></div>}
    </>
  );
}
