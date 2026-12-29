"use client";
import { A, useLang } from "@/components/Lang";
import { use, useEffect, useState } from "react";
import { getJson, sendJson } from "@/lib/client";

export default function Accept({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params), { t, to } = useLang();
  const [d, setD] = useState<{ from: string; mine: boolean; error?: string } | null>(null);
  const [name, setName] = useState(""); const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  useEffect(() => { getJson(`/api/friends/invite/${id}`).then((r) => { setD(r); setName(r.name ?? ""); }); }, [id]);
  async function accept() {
    setBusy(true); setErr("");
    const r = await sendJson(`/api/friends/invite/${id}`, { name, open });
    if (r.error) { setBusy(false); setErr(r.error); } else location.href = to(`/friends/${r.chat}`);
  }
  if (!d) return <p className="muted" role="status">{t("نفتح الدعوة...", "Opening the invite...", "بنفتح الدعوة...")}</p>;
  if (d.error) return <><h1>{t("هذه الدعوة لا تعمل", "This invite doesn't work", "الدعوة دي مش شغالة")}</h1><p>{d.error}</p><A className="btn" href="/">{t("الصفحة الرئيسية", "Home page")}</A></>;
  if (d.mine) return <><h1>{t("هذه دعوتك أنت", "This is your own invite", "دي دعوتك إنت")}</h1><p>{t("أرسل الرابط إلى صديقك ليفتحه من جهازه.", "Send the link to your friend to open on their own device.", "ابعت الرابط لصاحبك يفتحه من عنده.")}</p><A className="btn" href="/friends">{t("أصدقائي", "Friends", "أصحابي")}</A></>;
  return (
    <>
      <h1>{t(`دعوة من ${d.from}`, `${d.from} invited you`)}</h1>
      <p>{t("تحدثا عن الأطقم داخل ستايليستي، وليقترح كل منكما على الآخر ما يلبسه.", "Talk outfits inside Stylisti and pick what the other should wear.", "اتكلموا عن الأطقم جوه ستايليستي، وكل واحد يقترح على التاني يلبس إيه.")}</p>
      <div className="card">
        <label style={{ marginTop: 0 }}>{t("اسمك", "Your name")}<input value={name} maxLength={30} autoComplete="given-name" onChange={(e) => setName(e.target.value)} /></label>
        <label className="row allow"><input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} />{t(`اسمح لـ${d.from} برؤية دولابي وتنسيق أطقم لي منه`, `Let ${d.from} see my pieces to put outfits together for me`, `اسمح لـ${d.from} إنه يشوف قطع دولابي وينسّقلي منها`)}</label>
        <p className="muted">{t("هذا اختياري، وتستطيع تغييره في أي وقت من المحادثة.", "This is optional. You can change it any time from the chat.", "ده اختياري، وتقدر تغيّره في أي وقت من المحادثة.")}</p>
        <button className="btn" disabled={busy || !name.trim()} onClick={accept}>{t("اقبل الدعوة", "Accept")}</button>
        {err && <p className="error" role="alert">{err}</p>}
      </div>
    </>
  );
}
