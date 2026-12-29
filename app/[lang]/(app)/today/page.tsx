"use client";
import { HAS_SAMPLES } from "@/lib/site";
import { A, useCountry, useLang } from "@/components/Lang";
import { useEffect, useState } from "react";
import Board, { toPiece } from "@/components/Board";
import Icon from "@/components/Icon";
import { getJson, sendJson } from "@/lib/client";
import { occasionsFor } from "@/lib/occasions";
import type { Item } from "@/lib/types";

interface Today {
  demo: boolean; pieces: number; count: number; items: Item[]; today: string; error?: string;
  occasion: { id: string; name: string; planned: boolean; when: string; date: string };
  unread: number; fromFriend: { chat: string; n: number; look: number; answer?: "yes" | "no"; name: string; items: Item[] } | null;
  rest: { idle: boolean; items: Item[] };
}

export default function TodayPage() {
  const { t: say, lang } = useLang(), country = useCountry() ?? "EG";
  const [t, setT] = useState<Today | null>(null); const [planning, setPlanning] = useState(false);
  const [occasion, setOccasion] = useState("wedding"); const [date, setDate] = useState(""); const [err, setErr] = useState(""); const [worn, setWorn] = useState("");
  const load = () => getJson("/api/today").then(setT);
  useEffect(() => { load(); }, []);
  async function plan(p: object | null) {
    const r = await sendJson("/api/profile", { plan: p });
    if (r.error) return setErr(r.error);
    setPlanning(false); setErr(""); load();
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
      <p>{say("حدد القطع التي عندك لترى أول طقم بدون تصوير. لن يستغرق ذلك دقيقة.", "Tick the pieces you own and get your first outfit without taking a single photo. It takes under a minute.", "علّم على القطع اللي عندك وهتاخد أول طقم من غير ما تصوّر حاجة. مش هياخد دقيقة.")}</p>
      <div className="stack">
        <A className="btn" href="/start">{say("ابدأ بدون تصوير", "Start without photos", "ابدأ من غير تصوير")}</A>
        <A className="btn secondary" href="/wardrobe">{say("صوّر قطعك", "Photograph your clothes")}</A>
      </div>
      {HAS_SAMPLES && <p className="muted" style={{ marginTop: 20 }}>{say("تريد أن تجرب أولًا؟", "Want a look first?", "عايز تجرب الأول؟")} <button className="link" onClick={useDemo}>{say("افتح الدولاب التجريبي", "Open the sample wardrobe")}</button>{say("، وفيه 20 قطعة مرسومة وليست حقيقية.", ". It has 20 drawn pieces, not real ones.", "، وفيه 20 قطعة مرسومة مش حقيقية.")}</p>}
    </>
  );
  const o = t.occasion, outfits = t.count > 2 ? say("3 أطقم", "3 outfits") : t.count === 2 ? say("طقمان", "2 outfits", "طقمين") : say("طقم واحد", "1 outfit");
  return (
    <>
      {logo}
      <h1>{o.planned ? `${o.name} ${o.when}.` : say("ماذا تلبس اليوم؟", "What are you wearing today?", "هتلبس إيه النهارده؟")}{o.planned && t.count > 0 && ` ${say(`جاهز لك: ${outfits}.`, `${outfits} ready.`, `جاهزلك: ${outfits}.`)}`}</h1>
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
        {t.count ? <Board pieces={t.items.map(toPiece)} prices /> : <p>{say("يحتاج دولابك إلى قطع أخرى لتكوين طقم لهذه المناسبة.", "Your wardrobe needs a few more pieces to make an outfit for this.", "دولابك ناقصه شوية قطع عشان يطلع طقم للمناسبة دي.")}</p>}
        <A className="btn" href={t.count ? `/style?occasion=${o.id}` : "/wardrobe"}>{t.count ? (t.count > 1 ? say("اعرض الأطقم", "Show me the outfits", "وريني الأطقم") : say("اعرض الطقم", "Show me the outfit", "وريني الطقم")) : say("أضف قطعًا", "Add pieces", "ضيف قطع")}</A>
      </section>
      {planning ? (
        <div className="card">
          <label>{say("المناسبة", "Occasion")}
            <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>{occasionsFor({ lang, country }).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          </label>
          <label>{say("اليوم", "Day")}<input type="date" min={t.today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          {err && <p className="error" role="alert">{err}</p>}
          <div className="row" style={{ marginTop: 12 }}><button className="btn" disabled={!date} onClick={() => plan({ occasion, date })}>{say("جهّز لي أطقمًا", "Get me ready", "جهّزلي أطقم")}</button><button className="btn secondary" onClick={() => setPlanning(false)}>{say("إلغاء", "Cancel")}</button></div>
        </div>
      ) : (
        <p className="muted planLine">{o.planned ? <button className="link" onClick={() => plan(null)}>{say("انتهت المناسبة أو أُلغيت", "It's over or cancelled", "المناسبة خلصت أو اتلغت")}</button> : <button className="link" onClick={() => setPlanning(true)}>{say("عندك مناسبة قريبة؟ أضفها ونجهز لك أطقمها", "Something coming up? Add it and we'll get you ready", "عندك مناسبة قريبة؟ ضيفها ونجهزلك أطقمها")}</button>}</p>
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
