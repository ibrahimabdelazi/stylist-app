"use client";
// مراجعة المحلات: إدارة الموقع بتوافق على المحل قبل ما منتجاته تظهر للعملاء
import { useEffect, useState } from "react";
import { useCountry, useLang } from "@/components/Lang";
import { getJson, sendJson } from "@/lib/client";
import { countryName, money } from "@/lib/countries";
import { fullDay } from "@/lib/days";
import type { Item, Shop, ShopStatus } from "@/lib/types";

interface Row extends Shop { status: ShopStatus; products: Item[] }
interface Data { ready?: boolean; ok?: boolean; shops?: Row[]; error?: string }

export default function Admin() {
  const { t, lang } = useLang(), here = useCountry() ?? "EG";
  const [d, setD] = useState<Data | null>(null); const [key, setKey] = useState(""); const [err, setErr] = useState("");
  const [busy, setBusy] = useState(""); const [no, setNo] = useState<{ id: string; note: string } | null>(null);
  useEffect(() => { getJson("/api/admin").then(setD); }, []);
  const send = async (body: object, id: string) => {
    setBusy(id); setErr("");
    const r = await sendJson("/api/admin", body);
    setBusy("");
    if (r.error) return setErr(r.error);
    setD(r); setNo(null); setKey("");
  };
  if (!d) return <p className="muted" role="status">{t("نفتح الصفحة...", "Opening...", "بنفتح الصفحة...")}</p>;
  if (d.error) return <p className="error" role="alert">{d.error}</p>;
  const title = <h1>{t("مراجعة المحلات", "Shop review")}</h1>, error = err && <p className="error" role="alert">{err}</p>;
  if (!d.ok) return (
    <>
      {title}
      {!d.ready ? <p>{t("الصفحة مقفلة حتى تضيف كلمة سر باسم STYLISTI_ADMIN_KEY في إعدادات الموقع، من 16 حرفًا على الأقل.", "This page is closed until you add a password named STYLISTI_ADMIN_KEY to the site settings, at least 16 characters long.", "الصفحة مقفولة لحد ما تضيف كلمة سر باسم STYLISTI_ADMIN_KEY في إعدادات الموقع، 16 حرف على الأقل.")}</p> : (
        <form className="card" onSubmit={(e) => { e.preventDefault(); send({ key }, "key"); }}>
          <label>{t("كلمة السر", "Password")}<input type="password" autoComplete="current-password" dir="ltr" required value={key} onChange={(e) => setKey(e.target.value)} /></label>
          {error}
          <button className="btn" style={{ marginTop: 14 }} disabled={!!busy}>{t("دخول", "Sign in")}</button>
        </form>
      )}
    </>
  );
  const shops = d.shops ?? [];
  const groups: Array<[ShopStatus, string]> = [["pending", t("في انتظار موافقتك", "Waiting for you", "مستنيين موافقتك")], ["approved", t("ظاهرة للعملاء", "Live", "ظاهرين للعملاء")], ["rejected", t("غير ظاهرة", "Hidden", "مش ظاهرين")]];
  return (
    <>
      {title}
      {error}
      {groups.map(([status, name]) => {
        const list = shops.filter((s) => s.status === status);
        return (list.length > 0 || status === "pending") && (
          <section key={status}>
            <div className="sectionHead"><h2>{name}</h2><span className="muted">{list.length}</span></div>
            {!list.length && <p className="muted">{t("لا يوجد محل جديد.", "No new shops.", "مفيش محلات جديدة.")}</p>}
            {list.map((s) => (
              <div key={s.id} className="card review">
                <b>{s.name}</b>
                <p className="muted">{[s.country && countryName(s.country, lang), s.address, fullDay(s.createdAt.slice(0, 10), { lang, country: here })].filter(Boolean).join(" · ")}</p>
                {(s.phone || s.link) && <p className="contact">{s.phone && <a href={`tel:${s.phone}`} dir="ltr">{s.phone}</a>}{s.link && <a href={s.link} target="_blank" rel="noopener noreferrer nofollow" dir="ltr">{s.link}</a>}</p>}
                {s.note && <p>{t("سبب الرفض", "Reason")}: {s.note}</p>}
                {s.products.length ? <ul className="scroller cards">{s.products.map((i) => <li key={i.id}><img className="thumb" src={`/api/img/${i.image}`} alt="" />{i.name}<small>{money(i.shop!.price, i.shop!.currency!, lang)}</small></li>)}</ul> : <p className="muted">{t("لم يضف منتجات بعد.", "No products yet.", "لسه مضافش منتجات.")}</p>}
                {no?.id === s.id ? (
                  <>
                    <label>{t("السبب، ويظهر لصاحب المحل (اختياري)", "Reason, shown to the shop (optional)", "السبب، وهيظهر لصاحب المحل (اختياري)")}<input maxLength={200} value={no.note} onChange={(e) => setNo({ id: s.id, note: e.target.value })} /></label>
                    <div className="row"><button className="btn danger" disabled={!!busy} onClick={() => send({ shopId: s.id, status: "rejected", note: no.note }, s.id)}>{status === "approved" ? t("أخفِ المحل", "Hide shop", "اخفي المحل") : t("ارفض", "Reject")}</button><button className="btn secondary" disabled={!!busy} onClick={() => setNo(null)}>{t("إلغاء", "Cancel", "رجوع")}</button></div>
                  </>
                ) : (
                  <div className="row">
                    {status !== "approved" && <button className="btn" disabled={!!busy} onClick={() => send({ shopId: s.id, status: "approved" }, s.id)}>{t("موافق", "Approve")}</button>}
                    {status !== "rejected" && <button className="btn secondary" disabled={!!busy} onClick={() => setNo({ id: s.id, note: "" })}>{status === "approved" ? t("أخفِ المحل", "Hide shop", "اخفي المحل") : t("ارفض", "Reject")}</button>}
                  </div>
                )}
              </div>
            ))}
          </section>
        );
      })}
    </>
  );
}
