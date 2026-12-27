"use client";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Looks from "@/components/Looks";
import { getJson, sendJson } from "@/lib/client";
import { COLOR_FAMILIES, COLOR_HEX } from "@/lib/colors";
import type { Profile } from "@/lib/db";
import type { MyStyle } from "@/lib/mystyle";
import { CLOTHES_SIZES, SHOE_SIZES, STYLES } from "@/lib/profile";
import type { Item } from "@/lib/types";

interface Data { style: MyStyle | null; profile: Profile; wishes: number; share: string | null; error?: string }
interface Saved { id: string; title: string; itemIds: string[]; items: Item[] }

export default function Me() {
  const [d, setD] = useState<Data | null>(null); const [saved, setSaved] = useState<Saved[]>([]);
  const [editing, setEditing] = useState(false); const [err, setErr] = useState("");
  const loadSaved = () => getJson("/api/outfits").then((r) => setSaved(r.outfits ?? []));
  useEffect(() => { getJson("/api/mystyle").then(setD); loadSaved(); }, []);
  if (!d) return <p className="muted" role="status">بنحسب ستايلك...</p>;
  if (d.error) return <p className="error" role="alert">{d.error}</p>;
  const p = d.profile, total = d.style?.palette.reduce((s, c) => s + c.count, 0) ?? 0;
  const set = async (patch: Partial<Profile>) => {
    const r = await sendJson("/api/profile", patch);
    setErr(r.error ?? ""); if (r.profile) setD({ ...d, profile: r.profile });
  };
  const avoid = p.avoid ?? [], flip = (c: string) => set({ avoid: avoid.includes(c) ? avoid.filter((x) => x !== c) : [...avoid, c] });
  return (
    <>
      {d.style ? (
        <>
          <p className="muted" style={{ margin: 0 }}>ستايلك من واقع دولابك</p>
          <h1>{d.style.title}</h1>
          <div className="palette" role="img" aria-label={`ألوان دولابك: ${d.style.palette.map((c) => `${c.color} ${Math.round((c.count / total) * 100)}%`).join("، ")}`}>{d.style.palette.map((c) => <i key={c.color} style={{ flex: c.count, background: COLOR_HEX[c.color] }} />)}</div>
          <p>{d.style.tip}</p>
        </>
      ) : <><h1>ستايلي</h1><div className="card">{p.styles?.length ? `اخترت: ${p.styles.map((s) => STYLES[s]).join(" و")}. ` : ""}ضيف 3 قطع على الأقل ونحسبلك ستايلك وألوانك من دولابك. <a href="/start">ابدأ من غير تصوير</a></div></>}

      <div className="sectionHead" id="saved"><h2>أطقمك المحفوظة</h2>{saved.length > 0 && <span className="muted">{saved.length}</span>}</div>
      {saved.length ? <Looks looks={saved.map((s) => ({ title: s.title, items: s.items, href: `/me/outfit/${s.id}` }))} /> : <p className="muted">لما يعجبك طقم اضغط على القلب، وهتلاقيه هنا. <a href="/style">نسّقلي طقم</a></p>}

      <div className="sectionHead" id="limits"><h2>حدود لبسك</h2><button className="link" aria-expanded={editing} onClick={() => setEditing(!editing)}>{editing ? "تمام" : "عدّل"}</button></div>
      {err && <p className="error" role="alert">{err}</p>}
      {!editing ? (
        <ul className="sizes">
          <li>{{ men: "رجالي", women: "حريمي", unisex: "رجالي وحريمي" }[p.gender]}</li>
          {p.noShorts && <li>من غير شورت</li>}
          {p.sizes?.clothes && <li>مقاس {p.sizes.clothes}</li>}{p.sizes?.shoes && <li>جزمة {p.sizes.shoes}</li>}
          {avoid.map((c) => <li key={c}>من غير {c}</li>)}
        </ul>
      ) : (
        <div className="card">
          <p className="muted" style={{ marginTop: 0 }}>بنمشي عليها في القطع اللي بنقترحها من المحلات. دولابك إنت مش بيتأثر.</p>
          <b>اللبس يكون</b>
          <div className="chips">{(["men", "women", "unisex"] as const).map((g) => <button key={g} className={`chip ${p.gender === g ? "on" : ""}`} aria-pressed={p.gender === g} onClick={() => set({ gender: g })}>{{ men: "رجالي", women: "حريمي", unisex: "الاتنين" }[g]}</button>)}<button className={`chip ${p.noShorts ? "on" : ""}`} aria-pressed={!!p.noShorts} onClick={() => set({ noShorts: !p.noShorts })}>من غير شورت</button></div>
          <div className="row">
            <label>مقاس اللبس<select value={p.sizes?.clothes ?? ""} onChange={(e) => set({ sizes: { ...p.sizes, clothes: e.target.value } })}><option value="">مش محدد</option>{CLOTHES_SIZES.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label>مقاس الجزمة<select value={p.sizes?.shoes ?? ""} onChange={(e) => set({ sizes: { ...p.sizes, shoes: e.target.value } })}><option value="">مش محدد</option>{SHOE_SIZES.map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
          <b>ألوان مش بتحبها</b>
          <div className="chips">{COLOR_FAMILIES.map((c) => <button key={c} className={`chip dot ${avoid.includes(c) ? "on" : ""}`} aria-pressed={avoid.includes(c)} onClick={() => flip(c)}><i style={{ background: COLOR_HEX[c] }} />{c}</button>)}</div>
        </div>
      )}
      <div className="menu">
        <a href="/store#wished"><Icon name="heart" />نفسي فيها<small>{d.wishes || "لسه"}</small><Icon name="next" size={18} /></a>
        <a href={d.share ? `/v/${d.share}` : "/style#friends"}><Icon name="chat" />رأي الصحاب<small>{d.share ? "تصويت شغال" : "ابعت أطقم"}</small><Icon name="next" size={18} /></a>
        <a href="/check"><Icon name="tag" />أشتريها ولا لأ؟<small>صوّر قطعة</small><Icon name="next" size={18} /></a>
        <a href="/shop"><Icon name="bag" />عندك محل؟<small>ضيف منتجاتك</small><Icon name="next" size={18} /></a>
      </div>
    </>
  );
}
