"use client";
import { useState } from "react";
import { sendJson } from "@/lib/client";

export default function ShopForm() {
  const [f, setF] = useState({ name: "", phone: "", address: "", link: "" }); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const on = (k: keyof typeof f) => ({ value: f[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value }) });
  async function register(body: object) {
    setBusy(true); setErr("");
    const r = await sendJson("/api/shop", body);
    if (r.error) { setBusy(false); return setErr(r.error); }
    location.href = "/shop";
  }
  return (
    <form className="card shopForm" onSubmit={(e) => { e.preventDefault(); register(f); }}>
      <label>اسم المحل<input required maxLength={80} {...on("name")} /></label>
      <div className="row"><label>رقم التليفون (اختياري)<input inputMode="tel" dir="ltr" {...on("phone")} /></label><label>العنوان<input {...on("address")} /></label></div>
      <label>لينك المتجر أونلاين (لو فيه)<input dir="ltr" placeholder="https://" {...on("link")} /></label>
      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn" style={{ marginTop: 14 }} disabled={busy}>سجّل المحل</button>
      <p className="muted" style={{ marginBottom: 0 }}>عايز تتفرج الأول؟ <button type="button" className="link" onClick={() => register({ demo: true })}>افتح لوحة المحل التجريبي</button></p>
    </form>
  );
}
