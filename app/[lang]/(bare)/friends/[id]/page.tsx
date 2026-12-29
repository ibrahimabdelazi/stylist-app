"use client";
// الشات مع صاحب: كلام، وأطقم للنقاش، وترشيحات بالأيام
import { A, useLang } from "@/components/Lang";
import { use, useEffect, useRef, useState } from "react";
import Board from "@/components/Board";
import Icon from "@/components/Icon";
import TopBar from "@/components/TopBar";
import { getJson, sendJson, api } from "@/lib/client";
import type { ChatView, MessageView } from "@/lib/friends";

const EVERY = 4000;

export default function Chat({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params), { t, lang, to } = useLang(), url = `/api/friends/${id}`;
  const [c, setC] = useState<ChatView | null>(null); const [gone, setGone] = useState(""); const [err, setErr] = useState("");
  const [text, setText] = useState(""); const [busy, setBusy] = useState(false); const [menu, setMenu] = useState(false); const [leaving, setLeaving] = useState(false);
  const rev = useRef(0), end = useRef<HTMLDivElement>(null);
  const take = (r: ChatView) => { if (r.rev >= rev.current) { rev.current = r.rev; setC(r); } }; // رد قديم وصل متأخر ميرجّعش الشات لورا

  useEffect(() => {
    let stop = false, timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      if (!document.hidden) {
        const r = await getJson(`${url}?rev=${rev.current}`);
        if (stop) return;
        if (r.messages) take(r); else if (r.error && !rev.current) return setGone(r.error);
      }
      timer = setTimeout(load, EVERY);
    };
    load();
    return () => { stop = true; clearTimeout(timer); };
  }, [id]);
  const lastN = c?.messages.at(-1)?.n;
  useEffect(() => { if (lastN) end.current?.scrollIntoView({ block: "end" }); }, [lastN]);

  async function post(body: object): Promise<boolean> {
    setBusy(true); setErr("");
    const r = await sendJson(url, body);
    setBusy(false);
    if (r.error) setErr(r.error); else take(r);
    return !r.error;
  }
  const send = async (e: React.FormEvent) => { e.preventDefault(); if (text.trim() && await post({ kind: "text", text })) setText(""); };
  const leave = async () => { const r = await api(url, { method: "DELETE" }); if (r.error) setErr(r.error); else location.href = to("/friends"); };
  const allow = (open: boolean) => post({ action: "open", open });

  if (gone) return <><h1>{t("لا توجد محادثة هنا", "There's no chat here", "مفيش محادثة هنا")}</h1><p>{gone}</p><A className="btn" href="/friends">{t("أصدقائي", "Friends", "أصحابي")}</A></>;
  if (!c) return <p className="muted" role="status">{t("نفتح المحادثة...", "Opening the chat...", "بنفتح المحادثة...")}</p>;

  const time = (at: string) => new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "ar-u-nu-latn", { hour: "numeric", minute: "2-digit", ...(Date.now() - Date.parse(at) > 864e5 && { day: "numeric", month: "short" }) }).format(new Date(at));
  const looks = (m: MessageView) => m.looks!.map((l, i) => (
    <div className={`lookMsg ${m.pick === i ? "on" : ""}`} key={i}>
      <b>{m.kind === "outfits" && m.looks!.length > 1 ? `${t("طقم", "Outfit")} ${i + 1}` : l.title}</b>
      <Board pieces={l.pieces} />
      {m.kind === "plan" && !m.mine && !l.past && (
        <div className="segments">
          <button aria-pressed={l.answer === "yes"} disabled={busy} onClick={() => post({ action: "respond", n: m.n, look: i, answer: "yes" })}>{t("اخترت هذا", "I'll wear it", "هلبسه")}</button>
          <button aria-pressed={l.answer === "no"} disabled={busy} onClick={() => post({ action: "respond", n: m.n, look: i, answer: "no" })}>{t("لا يناسبني", "Not for me", "مش مناسب ليا")}</button>
        </div>
      )}
      {m.kind === "plan" && (m.mine || l.past) && l.answer && <small>{l.answer === "yes" ? (m.mine ? t(`${c.name}: اخترت هذا`, `${c.name}: I'll wear it`, `${c.name}: هلبسه`) : t("وافقت عليه", "You said yes")) : (m.mine ? t(`${c.name}: لا يناسبني`, `${c.name}: not for me`, `${c.name}: مش مناسب ليا`) : t("لم يناسبك", "Not for you", "ماكانش مناسب ليك"))}</small>}
      {m.kind === "outfits" && m.looks!.length > 1 && (m.mine
        ? m.pick === i && <small>{t(`اختيار ${c.name}`, `${c.name}'s pick`)}</small>
        : <button className="btn secondary" aria-pressed={m.pick === i} disabled={busy} onClick={() => post({ action: "respond", n: m.n, look: i, answer: "pick" })}>{m.pick === i ? t("هذا اختيارك", "Your pick", "ده اختيارك") : t("اختر هذا", "Pick this one", "اختار ده")}</button>)}
    </div>
  ));

  return (
    <div className="chat">
      <TopBar title={c.name} back="/friends"><button className="round" aria-label={t("إعدادات المحادثة", "Chat settings")} aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name={menu ? "x" : "edit"} /></button></TopBar>
      {menu && (
        <div className="card">
          <label className="row allow" style={{ marginTop: 0 }}><input type="checkbox" checked={c.myOpen} disabled={busy} onChange={(e) => allow(e.target.checked)} />{t(`اسمح لـ${c.name} برؤية دولابي وتنسيق أطقم لي منه`, `Let ${c.name} see my pieces to put outfits together for me`, `اسمح لـ${c.name} إنه يشوف قطع دولابي وينسّقلي منها`)}</label>
          {!leaving ? <button className="link" onClick={() => setLeaving(true)}>{t("إلغاء الصداقة", "Remove friend")}</button>
            : <><p>{t("ستُحذف المحادثة وكل ما فيها من عندك ومن عند صديقك.", "This deletes the chat and everything in it for both of you.", "المحادثة وكل اللي فيها هيتحذفوا من عندك ومن عند صاحبك.")}</p><div className="row"><button className="btn secondary" onClick={leave}>{t("احذف", "Delete")}</button><button className="btn" onClick={() => setLeaving(false)}>{t("تراجع", "Keep", "خليها")}</button></div></>}
        </div>
      )}
      {!c.messages.length && <p className="muted">{t("ابدأ برسالة، أو أرسل طقمًا من صفحة «نسّق لي» لتأخذ رأي صديقك.", "Start with a message, or send an outfit from Style me to get your friend's opinion.", "ابدأ برسالة، أو ابعت طقم من صفحة «نسّقلي» وخد رأي صاحبك.")}</p>}
      <ol className="messages" aria-live="polite">
        {c.messages.map((m) => (
          <li key={m.n} className={`${m.mine ? "mine" : ""} ${m.looks ? "withLooks" : ""}`}>
            {m.kind === "plan" && <b>{m.mine ? t(`اقتراحك لـ${c.name}`, `Your picks for ${c.name}`) : t(`اقتراح ${c.name} لك`, `${c.name} picked for you`, `اقتراح ${c.name} ليك`)}</b>}
            {m.kind === "outfits" && <b>{m.looks!.length > 1 ? t("أي طقم أختار؟", "Which one should I wear?", "أختار أنهي طقم؟") : t("ما رأيك في هذا الطقم؟", "What do you think of this outfit?", "إيه رأيك في الطقم ده؟")}</b>}
            {m.kind === "ask" && <><p>{m.mine ? t(`أرسلت طلبًا إلى ${c.name} للتنسيق من دولابه.`, `You asked ${c.name} to let you style from their wardrobe.`, `بعت طلب لـ${c.name} عشان تنسّق من دولابه.`) : t(`يطلب ${c.name} أن ينسّق لك من دولابك. إذا وافقت ستظهر قطعك أثناء التنسيق.`, `${c.name} wants to put outfits together for you and needs to see your pieces.`, `${c.name} بيستأذنك ينسّقلك من دولابك. لو وافقت، قطعك هتظهر وقت التنسيق.`)}</p>{!m.mine && (c.myOpen ? <small>{t("سمحت بذلك", "You allowed it", "إنت سمحت بده")}</small> : <button className="btn" disabled={busy} onClick={() => allow(true)}>{t("اسمح", "Allow")}</button>)}</>}
            {m.looks && <div className="lookRow">{looks(m)}</div>}
            {m.text && <p dir="auto">{m.text}</p>}
            <time dateTime={m.at}>{time(m.at)}</time>
          </li>
        ))}
      </ol>
      <div className="footBar chatBar">
        {err && <p className="error" role="alert">{err}</p>}
        <div className="chips">
          <A className="chip" href={`/friends/${id}/dress`}>{t(`نسّق لـ${c.name}`, `Style ${c.name}`)}</A>
          <A className="chip" href="/style">{t("أرسل طقمًا لي", "Send an outfit of mine", "ابعت طقم من عندي")}</A>
        </div>
        <form className="row" onSubmit={send}>
          <input value={text} maxLength={1000} dir="auto" aria-label={t("رسالتك", "Your message")} placeholder={t("اكتب رسالة", "Write a message")} onChange={(e) => setText(e.target.value)} />
          <button className="btn auto" disabled={busy || !text.trim()}>{t("أرسل", "Send", "ابعت")}</button>
        </form>
      </div>
      <div ref={end} />
    </div>
  );
}
