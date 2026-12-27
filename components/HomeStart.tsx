"use client";
import { useEffect, useState } from "react";

export default function HomeStart() {
  const [me, setMe] = useState<{ demo: boolean; ai: boolean; gender: string } | null>(null);
  useEffect(() => { fetch("/api/me").then((r) => r.json()).then(setMe); }, []);
  const useDemo = async () => { await fetch("/api/me", { method: "POST", body: JSON.stringify({ demo: true }) }); location.href = "/style"; };
  return (
    <>
      <h1>ستايليستك الشخصي بالذكاء الاصطناعي</h1>
      <div className="card">
        <p>صوّر قطع لبسك، اختار المناسبة، وخد 3 أطقم من دولابك. ولو ناقصك حاجة، نقولك تلاقيها فين.</p>
        <a className="btn" href="/wardrobe">ابدأ بدولابك</a>
      </div>
      <div className="card">
        <p>واقف قدام قطعة ومش عارف تشتريها؟ صوّرها، ونقولك عندك زيها ولا لأ وهتلبسها مع إيه.</p>
        <a className="btn secondary" href="/check">أشتريها ولا لأ؟</a>
      </div>
      <div className="card">
        <p className="muted">عايز تجرب الأول؟ فيه دولاب تجريبي فيه 20 قطعة ومحل تجريبي فيه 10 منتجات (بيانات مش حقيقية).</p>
        <button className="btn secondary" onClick={useDemo}>جرّب الدولاب التجريبي</button>
      </div>
      <div className="card">
        <p className="muted">عندك محل لبس أو إكسسوارات؟ ضيف منتجاتك مجانًا لفترة محدودة.</p>
        <a className="btn secondary" href="/shop">سجّل محلك</a>
      </div>
      {me && !me.ai && <p className="muted">ملحوظة: التعرف التلقائي على الصور مش شغال دلوقتي. تقدر تدخل بيانات القطعة بإيدك.</p>}
      {me?.demo && <p className="muted">إنت دلوقتي على الدولاب التجريبي.</p>}
    </>
  );
}
