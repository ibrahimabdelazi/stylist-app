"use client";
import { use, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Looks from "@/components/Looks";
import PieceFields from "@/components/PieceFields";
import TopBar from "@/components/TopBar";
import { getJson, sendJson } from "@/lib/client";
import { COLOR_HEX } from "@/lib/colors";
import type { Item } from "@/lib/types";

interface Data { item: Item; worn: string | null; fits: string[]; looks: Array<{ occasion: string; items: Item[] }>; error?: string }

export default function Piece({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [d, setD] = useState<Data | null>(null); const [draft, setDraft] = useState<Item | null>(null);
  const [sure, setSure] = useState(false); const [err, setErr] = useState("");
  const load = () => getJson(`/api/items/${id}`).then(setD);
  useEffect(() => { load(); }, [id]);
  if (!d) return <p className="muted" role="status">بنفتح القطعة...</p>;
  if (d.error) return <><h1>{d.error}</h1><a className="btn" href="/wardrobe">دولابي</a></>;
  const it = d.item;
  async function save() {
    const r = await sendJson(`/api/items/${id}`, draft!, "PATCH");
    if (r.error) return setErr(r.error);
    setErr(""); setDraft(null); load();
  }
  async function remove() {
    if (!sure) return setSure(true);
    const r = await sendJson(`/api/items/${id}`, {}, "DELETE");
    if (r.error) setErr(r.error); else location.href = "/wardrobe";
  }
  return (
    <>
      <TopBar title={it.name} back="/wardrobe"><button className="round" aria-label="عدّل بيانات القطعة" aria-expanded={!!draft} onClick={() => setDraft(draft ? null : it)}><Icon name={draft ? "x" : "edit"} /></button></TopBar>
      <div className="cover flat"><img src={`/api/img/${it.image}`} alt={it.name} /></div>
      {err && <p className="error" role="alert">{err}</p>}
      {draft ? (
        <div className="card">
          <PieceFields value={draft} onChange={(k, v) => setDraft({ ...draft, [k]: v })} />
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={save}>حفظ</button><button className="btn secondary" onClick={remove}>{sure ? "متأكد؟ امسحها" : "امسحها من الدولاب"}</button></div>
        </div>
      ) : (
        <>
          <dl className="facts">
            <div><dt>اللون</dt><dd><i className="dotColor" style={{ background: COLOR_HEX[it.color] }} />{it.color}</dd></div>
            <div><dt>رسمي قد إيه</dt><dd role="img" aria-label={`${it.formality} من 5`}>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={`pip ${n <= it.formality ? "on" : ""}`} />)}</dd></div>
            <div><dt>آخر مرة لبستها</dt><dd>{d.worn ?? "لسه متسجلتش"}</dd></div>
            <div><dt>تنفع لـ</dt><dd>{d.fits.join("، ") || "مش لمناسبة معينة"}</dd></div>
          </dl>
          {d.looks.length > 0 && <><h2>بتلبسها مع إيه</h2><Looks looks={d.looks.map((l) => ({ title: l.occasion, items: l.items }))} /></>}
          <a className="btn" style={{ marginTop: 16 }} href={`/style?with=${it.id}`}>نسّقلي طقم عليها</a>
        </>
      )}
    </>
  );
}
