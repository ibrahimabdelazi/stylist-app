"use client";
import { A, CountrySelect, LangSelect, useCountry, useLang } from "@/components/Lang";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Looks from "@/components/Looks";
import { getJson, sendJson, setCountry } from "@/lib/client";
import { and, comma, lower } from "@/lib/i18n";
import { COLOR_FAMILIES, COLOR_HEX, colorName } from "@/lib/colors";
import { countryName } from "@/lib/countries";
import type { Profile } from "@/lib/db";
import type { MyStyle } from "@/lib/mystyle";
import { CLOTHES_SIZES, SHOE_SIZES, STYLES } from "@/lib/profile";
import type { Item } from "@/lib/types";

interface Data { style: MyStyle | null; profile: Profile; wishes: number; unread: number; share: string | null; error?: string }
interface Saved { id: string; title: string; itemIds: string[]; items: Item[] }

const toCenter = (el: HTMLElement | null) => el?.scrollIntoView({ block: "center" }); // الزرارين يبانوا فوق القايمة اللي تحت

export default function Me() {
  const { t, lang } = useLang(), country = useCountry();
  const [d, setD] = useState<Data | null>(null); const [saved, setSaved] = useState<Saved[]>([]);
  const [editing, setEditing] = useState(false); const [err, setErr] = useState("");
  const [wipe, setWipe] = useState<"" | "ask" | "busy">(""); const [wipeErr, setWipeErr] = useState("");
  const loadSaved = () => getJson("/api/outfits").then((r) => setSaved(r.outfits ?? []));
  useEffect(() => { if (country) { getJson("/api/mystyle").then(setD); loadSaved(); } }, [country]);
  if (!d) return <p className="muted" role="status">{t("نتعرف على ستايلك...", "Working out your style...", "بنشوف ستايلك...")}</p>;
  if (d.error) return <p className="error" role="alert">{d.error}</p>;
  const p = d.profile, total = d.style?.palette.reduce((s, c) => s + c.count, 0) ?? 0;
  const set = async (patch: Partial<Profile>) => {
    const r = await sendJson("/api/profile", patch);
    setErr(r.error ?? ""); if (r.profile) setD({ ...d, profile: r.profile });
  };
  const wipeAll = async () => {
    setWipe("busy"); setWipeErr("");
    const r = await sendJson("/api/me", {}, "DELETE");
    if (r.ok) location.assign(lang === "en" ? "/en" : "/"); else { setWipe("ask"); setWipeErr(r.error ?? ""); }
  };
  const WHO = { men: t("رجال", "Men", "رجالي"), women: t("نساء", "Women", "حريمي"), unisex: t("الجميع", "Everyone", "الكل") };
  const avoid = p.avoid ?? [], flip = (c: string) => set({ avoid: avoid.includes(c) ? avoid.filter((x) => x !== c) : [...avoid, c] });
  return (
    <>
      {d.style ? (
        <>
          <p className="muted" style={{ margin: 0 }}>{t("ستايلك من ملابسك", "Your style, based on your wardrobe", "ستايلك من لبسك")}</p>
          <h1>{d.style.title}</h1>
          <div className="palette" role="img" aria-label={`${t("ألوان دولابك", "Your wardrobe colors")}: ${comma(lang, d.style.palette.map((c) => `${colorName(c.color, lang)} ${Math.round((c.count / total) * 100)}%`))}`}>{d.style.palette.map((c) => <i key={c.color} style={{ flex: c.count, background: COLOR_HEX[c.color] }} />)}</div>
          <p>{d.style.tip}</p>
        </>
      ) : <><h1>{t("ستايلي", "My style")}</h1><div className="card">{p.styles?.length ? `${t("اخترت", "You picked")}: ${and(lang, p.styles.map((s) => t(STYLES[s])))}. ` : ""}{t("أضف 3 قطع على الأقل لنعرف ستايلك وألوانك.", "Add at least 3 pieces and we'll work out your style and colors.", "ضيف 3 قطع على الأقل عشان نعرف ستايلك وألوانك.")} <A href="/start">{t("ابدأ بدون تصوير", "Start without photos", "ابدأ من غير تصوير")}</A></div></>}

      <div className="sectionHead" id="saved"><h2>{t("أطقمك المحفوظة", "Saved outfits")}</h2>{saved.length > 0 && <span className="muted">{saved.length}</span>}</div>
      {saved.length ? <Looks looks={saved.map((s) => ({ title: s.title, items: s.items, href: `/me/outfit/${s.id}` }))} /> : <p className="muted">{t("إذا أعجبك طقم فاضغط على القلب، وستجده هنا.", "Tap the heart on an outfit you like and it shows up here.", "لما طقم يعجبك دوس على القلب، وهتلاقيه هنا.")} <A href="/style">{t("نسّق لي طقمًا", "Style me", "نسّقلي طقم")}</A></p>}

      <div className="sectionHead" id="limits"><h2>{t("تفضيلاتك", "Your preferences")}</h2><button className="link" aria-expanded={editing} onClick={() => setEditing(!editing)}>{editing ? t("تم", "Done", "تمام") : t("تعديل", "Edit")}</button></div>
      {err && <p className="error" role="alert">{err}</p>}
      {!editing ? (
        <ul className="sizes">
          {country && <li>{countryName(country, lang)}</li>}<li>{WHO[p.gender]}</li>
          {p.noShorts && <li>{t("بدون شورت", "No shorts", "من غير شورت")}</li>}
          {p.sizes?.clothes && <li>{t("مقاس", "Size")} {p.sizes.clothes}</li>}{p.sizes?.shoes && <li>{t("حذاء", "Shoe", "جزمة")} {p.sizes.shoes}</li>}
          {avoid.map((c) => <li key={c}>{t("بدون", "No", "من غير")} {lower(lang, colorName(c, lang))}</li>)}
        </ul>
      ) : (
        <div className="card">
          <p className="muted" style={{ marginTop: 0 }}>{t("نراعيها في ما نقترحه من المحلات، ولا يتغير شيء في دولابك.", "We follow these when we suggest shop pieces. Your own wardrobe is not affected.", "بناخد بيها في القطع اللي بنقترحها من المحلات. دولابك مش بيتأثر بيها.")}</p>
          <label>{t("البلد (نحدد منه العملة والمحلات والمناسبات)", "Country (sets currency, shops and occasions)", "البلد (بنحدد منه العملة والمحلات والمناسبات)")}<CountrySelect onChange={(c) => { setCountry(c); set({ country: c }); }} /></label>
          <b>{t("الملابس", "Clothes for", "اللبس")}</b>
          <div className="chips">{(["men", "women", "unisex"] as const).map((g) => <button key={g} className={`chip ${p.gender === g ? "on" : ""}`} aria-pressed={p.gender === g} onClick={() => set({ gender: g })}>{WHO[g]}</button>)}<button className={`chip ${p.noShorts ? "on" : ""}`} aria-pressed={!!p.noShorts} onClick={() => set({ noShorts: !p.noShorts })}>{t("بدون شورت", "No shorts", "من غير شورت")}</button></div>
          <div className="row">
            <label>{t("مقاس الملابس", "Clothes size", "مقاس اللبس")}<select value={p.sizes?.clothes ?? ""} onChange={(e) => set({ sizes: { ...p.sizes, clothes: e.target.value } })}><option value="">{t("غير محدد", "Not set", "مش محدد")}</option>{CLOTHES_SIZES.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label>{t("مقاس الحذاء (أوروبي)", "Shoe size (EU)", "مقاس الجزمة (أوروبي)")}<select value={p.sizes?.shoes ?? ""} onChange={(e) => set({ sizes: { ...p.sizes, shoes: e.target.value } })}><option value="">{t("غير محدد", "Not set", "مش محدد")}</option>{SHOE_SIZES.map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
          <b>{t("ألوان لا تحبها", "Colors you don't like", "ألوان مش بتحبها")}</b>
          <div className="chips">{COLOR_FAMILIES.map((c) => <button key={c} className={`chip dot ${avoid.includes(c) ? "on" : ""}`} aria-pressed={avoid.includes(c)} onClick={() => flip(c)}><i style={{ background: COLOR_HEX[c] }} />{colorName(c, lang)}</button>)}</div>
        </div>
      )}
      <div className="menu">
        <A href="/store#wished"><Icon name="heart" />{t("المفضلة من المحلات", "Wish list")}<small>{d.wishes || t("فارغة", "Empty", "لسه فاضية")}</small><Icon name="next" size={18} /></A>
        <A href="/friends"><Icon name="chat" />{t("أصدقائي", "Friends", "أصحابي")}<small>{d.unread ? t(`رسائل جديدة: ${d.unread}`, `New messages: ${d.unread}`, `رسايل جديدة: ${d.unread}`) : t("محادثات واقتراحات", "Chats and picks", "كلام واقتراحات")}</small><Icon name="next" size={18} /></A>
        <A href={d.share ? `/v/${d.share}` : "/style#friends"}><Icon name="link" />{t("تصويت برابط", "Poll by link")}<small>{d.share ? t("تصويت مفتوح", "Poll open", "تصويت شغال") : t("أرسل أطقمًا", "Send outfits", "ابعت أطقم")}</small><Icon name="next" size={18} /></A>
        <A href="/check"><Icon name="tag" />{t("أشتريها أم لا؟", "Should I buy it?", "أشتريها ولا لأ؟")}<small>{t("صوّر قطعة", "Take a photo")}</small><Icon name="next" size={18} /></A>
        <A href="/shop"><Icon name="bag" />{t("عندك محل؟", "Have a shop?")}<small>{t("أضف منتجاتك", "Add your products", "ضيف منتجاتك")}</small><Icon name="next" size={18} /></A>
      </div>
      <label id="lang">{t("اللغة وطريقة الكلام", "Language")}<LangSelect /></label>
      <div className="wipe" id="delete">
        {!wipe ? <button className="link" onClick={() => setWipe("ask")}>{t("احذف كل بياناتي", "Delete all my data", "امسح كل بياناتي")}</button> : (
          <div className="card" role="group" aria-labelledby="wipeTitle" ref={toCenter}>
            <b id="wipeTitle">{t("هل تريد حذف كل بياناتك؟", "Delete all your data?", "تمسح كل بياناتك؟")}</b>
            <p>{t("سنحذف دولابك وصورك وأطقمك ومناسباتك وتفضيلاتك ومحادثاتك عندك وعند أصدقائك. لا يمكن إعادتها بعد الحذف. وإذا كان عندك محل فسيبقى كما هو.", "We'll delete your wardrobe, photos, outfits, events, preferences and chats, for you and your friends. This can't be undone. If you have a shop, it stays as it is.", "هنمسح دولابك وصورك وأطقمك ومناسباتك وتفضيلاتك ومحادثاتك عندك وعند أصحابك. ومش هينفع ترجع بعد المسح. ولو عندك محل هيفضل زي ما هو.")}</p>
            {wipeErr && <p className="error" role="alert">{wipeErr}</p>}
            <div className="row"><button className="btn danger" disabled={wipe === "busy"} onClick={wipeAll}>{wipe === "busy" ? t("نحذف بياناتك...", "Deleting...", "بنمسح...") : t("نعم، احذفها", "Yes, delete it", "أيوه، امسحها")}</button><button className="btn secondary" disabled={wipe === "busy"} onClick={() => setWipe("")}>{t("إلغاء", "Cancel", "لا، خليها")}</button></div>
          </div>
        )}
      </div>
    </>
  );
}
