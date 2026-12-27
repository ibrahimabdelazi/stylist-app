"use client";
import { useEffect, useState } from "react";
import Board, { toPiece } from "@/components/Board";
import Icon from "@/components/Icon";
import { getJson, sendJson } from "@/lib/client";
import { OCCASIONS } from "@/lib/occasions";
import type { Item } from "@/lib/types";

interface Today {
  demo: boolean; pieces: number; count: number; items: Item[]; today: string; error?: string;
  occasion: { id: string; name: string; planned: boolean; when: string; date: string };
  rest: { idle: boolean; items: Item[] };
}

export default function TodayPage() {
  const [t, setT] = useState<Today | null>(null); const [planning, setPlanning] = useState(false);
  const [occasion, setOccasion] = useState("wedding"); const [date, setDate] = useState(""); const [err, setErr] = useState("");
  const load = () => getJson("/api/today").then(setT);
  useEffect(() => { load(); }, []);
  async function plan(p: object | null) {
    const r = await sendJson("/api/profile", { plan: p });
    if (r.error) return setErr(r.error);
    setPlanning(false); setErr(""); load();
  }
  const useDemo = async () => { await sendJson("/api/me", { demo: true }); load(); };

  if (!t) return <p className="muted" role="status">بنفتح دولابك...</p>;
  if (t.error) return <p className="error" role="alert">{t.error}</p>;
  const logo = <div className="row homeTop"><a href="/"><img src="/brand/stylisti-lockup.svg" alt="Stylisti، الموقع" width={122} height={40} /></a><a className="round" href="/me#saved" aria-label="الأطقم المحفوظة"><Icon name="heart" /></a></div>;
  if (!t.pieces) return (
    <>
      {logo}
      <h1>نجهّز دولابك الأول؟</h1>
      <p>علّم على القطع اللي عندك وخد أول طقم من غير ما تصوّر حاجة. بياخد أقل من دقيقة.</p>
      <div className="stack">
        <a className="btn" href="/start">ابدأ من غير تصوير</a>
        <a className="btn secondary" href="/wardrobe">صوّر قطعك</a>
      </div>
      <p className="muted" style={{ marginTop: 20 }}>عايز تتفرج الأول؟ <button className="link" onClick={useDemo}>افتح الدولاب التجريبي</button>، فيه 20 قطعة مرسومة مش حقيقية.</p>
    </>
  );
  const o = t.occasion, outfits = t.count > 2 ? "3 أطقم" : t.count === 2 ? "طقمين" : "طقم";
  return (
    <>
      {logo}
      <h1>{o.planned ? `عندك ${o.name} ${o.when}.` : "تلبس إيه النهارده؟"}{o.planned && t.count > 0 && ` جهزتلك ${outfits}.`}</h1>
      <section className="hero">
        <span className="tag dark">{o.name}</span>
        {t.count ? <Board pieces={t.items.map(toPiece)} prices /> : <p>دولابك ناقصه قطع عشان نطلّع طقم للمناسبة دي.</p>}
        <a className="btn" href={t.count ? `/style?occasion=${o.id}` : "/wardrobe"}>{t.count ? `ورّيني ${outfits === "طقم" ? "الطقم" : "الأطقم"}` : "ضيف قطع"}</a>
      </section>
      {planning ? (
        <div className="card">
          <label>المناسبة
            <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>{OCCASIONS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          </label>
          <label>اليوم<input type="date" min={t.today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          {err && <p className="error" role="alert">{err}</p>}
          <div className="row" style={{ marginTop: 12 }}><button className="btn" disabled={!date} onClick={() => plan({ occasion, date })}>جهّزلي ليها</button><button className="btn secondary" onClick={() => setPlanning(false)}>إلغاء</button></div>
        </div>
      ) : (
        <p className="muted planLine">{o.planned ? <button className="link" onClick={() => plan(null)}>المناسبة دي عدّت أو اتلغت</button> : <button className="link" onClick={() => setPlanning(true)}>عندك مناسبة قريب؟ اكتبها ونجهزلك</button>}</p>
      )}
      <div className="tiles">
        <a href="/check"><Icon name="tag" size={24} />أشتريها ولا لأ؟</a>
        <a href="/wardrobe?add=1"><Icon name="cam" size={24} />صوّر كذا قطعة</a>
        <a href={`/style?occasion=${o.id}#friends`}><Icon name="chat" size={24} />رأي الصحاب</a>
      </div>
      {t.rest.items.length > 0 && (
        <>
          <div className="sectionHead"><h2>{t.rest.idle ? "بقالك كتير ملبستهمش" : "لسه ملبستهمش من هنا"}</h2><a href="/wardrobe">الدولاب</a></div>
          <ul className="scroller cards">{t.rest.items.map((i) => <li key={i.id}><a href={`/wardrobe/${i.id}`}><img className="thumb" src={`/api/img/${i.image}`} alt="" />{i.name}</a></li>)}</ul>
        </>
      )}
      {t.demo && <p className="muted">إنت على الدولاب التجريبي. <a href="/start">اعمل دولابك إنت</a></p>}
    </>
  );
}
