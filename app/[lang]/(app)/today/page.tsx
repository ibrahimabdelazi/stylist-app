"use client";
import { HAS_SAMPLES } from "@/lib/site";
import { A, useCountry, useLang } from "@/components/Lang";
import { useEffect, useState } from "react";
import Board, { toPiece } from "@/components/Board";
import ExampleOutfit from "@/components/ExampleOutfit";
import Icon from "@/components/Icon";
import { getJson, sendJson } from "@/lib/client";
import { occasionsFor } from "@/lib/occasions";
import type { Item } from "@/lib/types";

interface Today {
  demo: boolean; pieces: number; items: Item[]; today: string; error?: string;
  occasion: { id: string; name: string; plan: string | null } | null;
  plans: Array<{ id: string; occasion: string; name: string; when: string; items: Item[] }>;
  unread: number; fromFriend: { chat: string; n: number; look: number; answer?: "yes" | "no"; name: string; items: Item[] } | null;
  rest: { idle: boolean; items: Item[] };
}

export default function TodayPage() {
  const { t: say, lang } = useLang(), country = useCountry() ?? "EG";
  const [t, setT] = useState<Today | null>(null); const [planning, setPlanning] = useState(false);
  const [occasion, setOccasion] = useState("wedding"); const [date, setDate] = useState(""); const [err, setErr] = useState(""); const [worn, setWorn] = useState("");
  const load = () => getJson("/api/today").then(setT);
  useEffect(() => { load(); }, []);
  const [detail, setDetail] = useState(0); const [hint, setHint] = useState(""); const [busy, setBusy] = useState(false);
  async function plan(body: object) {
    setBusy(true); const r = await sendJson("/api/plans", body); setBusy(false);
    setErr(r.error ?? ""); if (r.error) return;
    setPlanning(false); load();
  }
  async function another() {
    setBusy(true); const r = await sendJson("/api/today", {}); setBusy(false);
    setHint(r.error ?? ""); if (r.items) setT((x) => x && { ...x, items: r.items });
  }
  async function wearToday() {
    const r = await sendJson("/api/outfits", { action: "wear", itemIds: t!.items.map((i) => i.id) });
    setHint(r.error ?? say("سجّلنا أنك لبسته اليوم.", "Noted, you're wearing it today.", "سجّلنا إنك لبسته النهارده."));
  }
  const useDemo = async () => { await sendJson("/api/me", { demo: true }); load(); };

  async function wearPick() {
    const f = t!.fromFriend!, r = await sendJson("/api/outfits", { action: "wear", itemIds: f.items.map((i) => i.id) });
    if (!r.error) await sendJson(`/api/friends/${f.chat}`, { action: "respond", n: f.n, look: f.look, answer: "yes" });
    setWorn(r.error ?? say("سجّلنا أنك لبسته اليوم.", "Noted, you're wearing it today.", "سجّلنا إنك لبسته النهارده."));
  }

  if (!t) return <p className="muted" role="status">{say("نفتح دولابك...", "Opening your wardrobe...", "بنفتح دولابك...")}</p>;
  if (t.error) return <p className="error" role="alert">{t.error}</p>;
  const logo = <div className="row homeTop"><A href="/"><img src="/brand/stylisti-lockup.svg" alt={say("Stylisti، الموقع", "Stylisti, website")} width={122} height={40} /></A><span className="row"><A className="round" href="/friends" aria-label={t.unread ? say(`أصدقائي، رسائل جديدة: ${t.unread}`, `Friends, new messages: ${t.unread}`, `أصحابي، رسايل جديدة: ${t.unread}`) : say("أصدقائي", "Friends", "أصحابي")}><Icon name="chat" />{t.unread > 0 && <em className="badge">{t.unread}</em>}</A><A className="round" href="/me#saved" aria-label={say("الأطقم المحفوظة", "Saved outfits")}><Icon name="heart" /></A></span></div>;
  if (!t.pieces) return (
    <>
      {logo}
      <h1>{say("لنجهز دولابك أولًا", "Let's set up your wardrobe", "تعالى نجهز دولابك الأول")}</h1>
      <ExampleOutfit />
      <p>{say("حدد القطع التي عندك لترى أول طقم بدون تصوير. لن يستغرق ذلك دقيقة.", "Tick the pieces you own and get your first outfit without taking a single photo. It takes under a minute.", "علّم على القطع اللي عندك وهتاخد أول طقم من غير ما تصوّر حاجة. مش هياخد دقيقة.")}</p>
      <div className="stack"><A className="btn secondary" href="/start">{say("ابدأ بدون تصوير", "Start without photos", "ابدأ من غير تصوير")}</A></div>
      {HAS_SAMPLES && <p className="muted" style={{ marginTop: 20 }}>{say("تريد أن تجرب أولًا؟", "Want a look first?", "عايز تجرب الأول؟")} <button className="link" onClick={useDemo}>{say("افتح الدولاب التجريبي", "Open the sample wardrobe")}</button>{say("، وفيه 20 قطعة للتجربة بصور توضيحية.", ". It has 20 example pieces, not yours.", "، وفيه 20 قطعة للتجربة بصور توضيحية.")}</p>}
    </>
  );
  const o = t.occasion!, has = t.items.length > 0, picked = occasionsFor({ lang, country }).find((x) => x.id === occasion);
  return (
    <>
      {logo}
      <h1>{o.plan ? say(`${o.name} اليوم.`, `${o.name} today.`, `${o.name} النهارده.`) : say("ماذا تلبس اليوم؟", "What are you wearing today?", "هتلبس إيه النهارده؟")}</h1>
      {t.fromFriend && (
        <section className="card outfitCard">
          <h2 style={{ marginTop: 0 }}>{say(`اقتراح ${t.fromFriend.name} لك اليوم`, `${t.fromFriend.name} picked this for you today`, `اقتراح ${t.fromFriend.name} ليك النهارده`)}</h2>
          <Board pieces={t.fromFriend.items.map(toPiece)} prices />
          <div className="row" style={{ marginTop: 12 }}><button className="btn" disabled={!!worn} onClick={wearPick}>{say("اخترت هذا", "I'll wear it", "هلبسه")}</button><A className="btn secondary" href={`/friends/${t.fromFriend.chat}`}>{say("افتح المحادثة", "Open the chat")}</A></div>
          {worn && <p className="muted" role="status">{worn}</p>}
        </section>
      )}
      <section className="hero">
        <span className="tag dark">{o.name}</span>
        {has ? <Board pieces={t.items.map(toPiece)} prices /> : <p>{say("يحتاج دولابك إلى قطع أخرى لتكوين طقم لهذه المناسبة.", "Your wardrobe needs a few more pieces to make an outfit for this.", "دولابك ناقصه شوية قطع عشان يطلع طقم للمناسبة دي.")}</p>}
        {has ? <div className="row"><button className="btn" disabled={busy} onClick={wearToday}>{say("اخترت هذا", "I'll wear it", "هلبسه")}</button><button className="btn secondary" disabled={busy} onClick={() => (o.plan ? plan({ action: "swap", id: o.plan }) : another())}>{say("اقترح غيره", "Show another", "اقترح غيره")}</button></div>
          : <A className="btn" href="/wardrobe">{say("أضف قطعًا", "Add pieces", "ضيف قطع")}</A>}
      </section>
      <p className="muted" role="status">{hint || (!planning && err)}</p>
      {has && <p className="muted planLine"><A href={`/style?occasion=${o.id}`}>{say("اعرض أطقمًا أكثر وغيّر القطع", "See more outfits and swap pieces", "وريني أطقم أكتر وأغيّر القطع")}</A></p>}
      {t.plans.length > 0 && (
        <section>
          <div className="sectionHead"><h2>{say("مناسبات قادمة", "Coming up", "مناسبات جاية")}</h2></div>
          {t.plans.map((p) => (
            <div className="plan" key={p.id}>
              {p.items.length > 0 && <Board pieces={p.items.map(toPiece)} />}
              <div><b>{p.name}</b><p className="muted">{p.when}{!p.items.length && say("، دولابك لا يكفي لطقم كامل", ", your wardrobe can't complete an outfit yet", "، دولابك مش كفاية لطقم كامل")}</p>
                <div className="row">{p.items.length > 0 && <button className="link" disabled={busy} onClick={() => plan({ action: "swap", id: p.id })}>{say("غيّر الطقم", "Change outfit")}</button>}<button className="link" disabled={busy} onClick={() => plan({ action: "remove", id: p.id })}>{say("احذف", "Remove", "شيلها")}</button></div></div>
            </div>
          ))}
        </section>
      )}
      {planning ? (
        <div className="card">
          <label>{say("المناسبة", "Occasion")}
            <select value={occasion} onChange={(e) => { setOccasion(e.target.value); setDetail(0); }}>{occasionsFor({ lang, country }).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          </label>
          {picked && <><b>{picked.question}</b><div className="segments">{picked.details.map((d, i) => <button key={d.name} aria-pressed={detail === i} onClick={() => setDetail(i)}>{d.name}</button>)}</div></>}
          <label>{say("اليوم", "Day")}<input type="date" min={t.today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          {err && <p className="error" role="alert">{err}</p>}
          <div className="row" style={{ marginTop: 12 }}><button className="btn" disabled={!date || busy} onClick={() => plan({ occasion, detail, date })}>{say("جهّز لي طقمًا", "Get me ready", "جهّزلي طقم")}</button><button className="btn secondary" onClick={() => { setPlanning(false); setErr(""); }}>{say("إلغاء", "Cancel")}</button></div>
        </div>
      ) : (
        <p className="planLine"><button className="link" onClick={() => { setPlanning(true); setErr(""); }}>{t.plans.length ? say("أضف مناسبة أخرى", "Add another event", "ضيف مناسبة تانية") : say("عندك مناسبة قريبة؟ أضفها ونجهز لك طقمها", "Something coming up? Add it and we'll get you ready", "عندك مناسبة قريبة؟ ضيفها ونجهزلك طقمها")}</button>{o.plan && <>{" "}<button className="link" onClick={() => plan({ action: "remove", id: o.plan })}>{say("أُلغيت المناسبة", "It's cancelled", "المناسبة اتلغت")}</button></>}</p>
      )}
      <div className="tiles">
        <A href="/check"><Icon name="tag" size={24} />{say("أشتريها أم لا؟", "Should I buy it?", "أشتريها ولا لأ؟")}</A>
        <A href="/wardrobe?add=1"><Icon name="cam" size={24} />{say("صوّر عدة قطع", "Scan several pieces", "صوّر كذا قطعة")}</A>
        <A href={`/style?occasion=${o.id}#friends`}><Icon name="chat" size={24} />{say("رأي الأصدقاء", "Ask friends", "رأي أصحابك")}</A>
      </div>
      {t.rest.items.length > 0 && (
        <>
          <div className="sectionHead"><h2>{t.rest.idle ? say("لم تلبسها منذ فترة", "Not worn in a while", "بقالك فترة ملبستهاش") : say("لم تلبسها بعد", "Not worn yet", "لسه ملبستهاش")}</h2><A href="/wardrobe">{say("الدولاب", "Wardrobe")}</A></div>
          <ul className="scroller cards">{t.rest.items.map((i) => <li key={i.id}><A href={`/wardrobe/${i.id}`}><img className="thumb" src={`/api/img/${i.image}`} alt="" />{i.name}</A></li>)}</ul>
        </>
      )}
      {t.demo && <p className="muted">{say("هذا دولاب تجريبي.", "This is the sample wardrobe.", "ده دولاب تجريبي.")} <A href="/start">{say("أنشئ دولابك", "Create your own", "اعمل دولابك")}</A></p>}
    </>
  );
}
