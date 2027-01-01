"use client";
import { useState } from "react";
import { CountrySelect, useCountry, useLang } from "./Lang";
import { HAS_SAMPLES } from "@/lib/site";
import { sendJson } from "@/lib/client";

export default function ShopForm() {
  const { t, to } = useLang(), detected = useCountry(), [country, setShopCountry] = useState("");
  const [f, setF] = useState({ name: "", phone: "", address: "", link: "" }); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const on = (k: keyof typeof f) => ({ value: f[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value }) });
  async function register(body: object) {
    setBusy(true); setErr("");
    const r = await sendJson("/api/shop", body);
    if (r.error) { setBusy(false); return setErr(r.error); }
    location.href = to("/shop");
  }
  return (
    <form className="card shopForm" onSubmit={(e) => { e.preventDefault(); register({ ...f, country: country || detected }); }}>
      <label>{t("اسم المحل", "Shop name")}<input required maxLength={80} {...on("name")} /></label>
      <label>{t("البلد. تظهر منتجاتك لعملاء هذا البلد، وأسعارك بعملته", "Country. Your products show to customers there, priced in its currency", "البلد. منتجاتك هتظهر لعملاء البلد ده، وأسعارك بعملته")}<CountrySelect value={country || undefined} onChange={setShopCountry} /></label>
      <div className="row"><label>{t("رقم الهاتف (اختياري)", "Phone (optional)", "رقم الموبايل (اختياري)")}<input inputMode="tel" dir="ltr" {...on("phone")} /></label><label>{t("العنوان", "Address")}<input {...on("address")} /></label></div>
      <label>{t("رابط المتجر الإلكتروني (إن وجد)", "Online shop link (if any)", "رابط المتجر الأونلاين (لو موجود)")}<input dir="ltr" placeholder="https://" {...on("link")} /></label>
      <p className="muted" style={{ marginBottom: 0 }}>{t("نراجع كل محل قبل أن تظهر منتجاته للعملاء. ويمكنك إضافة منتجاتك أثناء المراجعة.", "We review every shop before its products show to customers. You can add products while you wait.", "بنراجع كل محل قبل ما منتجاته تظهر للعملاء. وتقدر تضيف منتجاتك وإنت مستني.")}</p>
      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn" style={{ marginTop: 14 }} disabled={busy}>{t("سجّل المحل", "Register the shop")}</button>
      {HAS_SAMPLES && <p className="muted" style={{ marginBottom: 0 }}>{t("تريد أن تجرب أولًا؟", "Want a look first?", "عايز تجرب الأول؟")} <button type="button" className="link" onClick={() => register({ demo: true })}>{t("افتح لوحة المحل التجريبي", "Open the sample shop dashboard")}</button></p>}
    </form>
  );
}
