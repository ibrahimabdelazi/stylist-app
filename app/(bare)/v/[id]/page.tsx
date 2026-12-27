"use client";
import { use, useEffect, useState } from "react";
import Board from "@/components/Board";
import type { ShareView } from "@/lib/share";

export default function Vote({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [s, setS] = useState<ShareView | null>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  async function call(init?: RequestInit) {
    setBusy(true); setErr("");
    const r = await fetch(`/api/share/${id}`, init).then((r) => r.json()).catch(() => ({ error: "حصلت مشكلة في الاتصال. جرّب تاني." }));
    setBusy(false);
    if (r.error) setErr(r.error); else setS(r);
  }
  useEffect(() => { call(); }, [id]);
  const choose = (choice: number) => call({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ choice }) });

  if (!s) return err ? <><h1>مش لاقيين التصويت</h1><p>{err}</p><a className="btn" href="/">الصفحة الرئيسية</a></> : <p className="muted">بنفتح الأطقم...</p>;
  const total = s.counts?.reduce((a, b) => a + b, 0) ?? 0;
  return (
    <>
      <h1>{s.mine ? "رأي صحابك" : "ساعدني أختار"}</h1>
      <p className="muted">
        المناسبة: {s.occasion}. {s.mine ? (total ? `عدد الأصوات: ${total}.` : "لسه محدش صوّت.") : s.myVote === null ? "اختار الطقم اللي عاجبك أكتر." : "صوتك وصل، وتقدر تغيّره."}
      </p>
      {s.outfits.map((o, i) => (
        <div className={`card outfitCard vote ${s.myVote === i ? "on" : ""}`} key={i}>
          <h2>طقم {i + 1}</h2>
          <Board pieces={o.map((p, j) => ({ id: String(j), category: p.category, name: p.name, src: `/api/share/${id}/img?o=${i}&i=${j}` }))} />
          <p className="muted">{o.map((p) => p.name).join("، ")}.</p>
          {s.counts && (
            <>
              <div className="bar"><i style={{ width: `${total ? (s.counts[i] / total) * 100 : 0}%` }} /></div>
              <div className="muted">الأصوات: {s.counts[i]}</div>
            </>
          )}
          {!s.mine && <button className={s.myVote === i ? "btn" : "btn secondary"} style={{ marginTop: 12 }} aria-pressed={s.myVote === i} disabled={busy} onClick={() => choose(i)}>{s.myVote === i ? "ده اختيارك" : "اختار ده"}</button>}
        </div>
      ))}
      {err && <p className="error" role="alert">{err}</p>}
      {s.mine
        ? <button className="btn secondary" onClick={() => call()} disabled={busy}>حدّث النتيجة</button>
        : <div className="card"><p style={{ marginTop: 0 }}>عايز أطقم من دولابك إنت؟</p><a className="btn" href="/start">اعمل دولابك</a></div>}
    </>
  );
}
