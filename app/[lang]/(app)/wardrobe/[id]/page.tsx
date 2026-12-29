"use client";
import { A, useLang } from "@/components/Lang";
import { use, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Looks from "@/components/Looks";
import PieceFields from "@/components/PieceFields";
import TopBar from "@/components/TopBar";
import { getJson, sendJson } from "@/lib/client";
import { comma } from "@/lib/i18n";
import { COLOR_HEX, colorName } from "@/lib/colors";
import type { Item } from "@/lib/types";

interface Data { item: Item; worn: string | null; fits: string[]; looks: Array<{ occasion: string; items: Item[] }>; error?: string }

export default function Piece({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params), { t, lang, to } = useLang();
  const [d, setD] = useState<Data | null>(null); const [draft, setDraft] = useState<Item | null>(null);
  const [sure, setSure] = useState(false); const [err, setErr] = useState("");
  const load = () => getJson(`/api/items/${id}`).then(setD);
  useEffect(() => { load(); }, [id]);
  if (!d) return <p className="muted" role="status">{t("نفتح القطعة...", "Opening...", "بنفتح القطعة...")}</p>;
  if (d.error) return <><h1>{d.error}</h1><A className="btn" href="/wardrobe">{t("دولابي", "My wardrobe")}</A></>;
  const it = d.item;
  async function save() {
    const r = await sendJson(`/api/items/${id}`, draft!, "PATCH");
    if (r.error) return setErr(r.error);
    setErr(""); setDraft(null); load();
  }
  async function remove() {
    if (!sure) return setSure(true);
    const r = await sendJson(`/api/items/${id}`, {}, "DELETE");
    if (r.error) setErr(r.error); else location.href = to("/wardrobe");
  }
  return (
    <>
      <TopBar title={it.name} back="/wardrobe"><button className="round" aria-label={t("عدّل بيانات القطعة", "Edit details")} aria-expanded={!!draft} onClick={() => setDraft(draft ? null : it)}><Icon name={draft ? "x" : "edit"} /></button></TopBar>
      <div className="cover flat"><img src={`/api/img/${it.image}`} alt={it.name} /></div>
      {err && <p className="error" role="alert">{err}</p>}
      {draft ? (
        <div className="card">
          <PieceFields value={draft} onChange={(k, v) => setDraft({ ...draft, [k]: v })} />
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={save}>{t("حفظ", "Save")}</button><button className="btn secondary" onClick={remove}>{sure ? t("متأكد؟ احذفها", "Sure? Delete it") : t("احذفها من الدولاب", "Delete from wardrobe")}</button></div>
        </div>
      ) : (
        <>
          <dl className="facts">
            <div><dt>{t("اللون", "Color")}</dt><dd><i className="dotColor" style={{ background: COLOR_HEX[it.color] }} />{colorName(it.color, lang)}</dd></div>
            <div><dt>{t("درجة الرسمية", "How dressy", "رسمية قد إيه؟")}</dt><dd role="img" aria-label={t(`${it.formality} من 5`, `${it.formality} out of 5`)}>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={`pip ${n <= it.formality ? "on" : ""}`} />)}</dd></div>
            <div><dt>{t("آخر مرة لبستها", "Last worn")}</dt><dd>{d.worn ?? t("غير مسجلة", "Not recorded", "مش متسجلة")}</dd></div>
            <div><dt>{t("تصلح لـ", "Good for", "تنفع في")}</dt><dd>{comma(lang, d.fits) || t("لا مناسبة محددة", "Nothing in particular", "مش لمناسبة معينة")}</dd></div>
          </dl>
          {d.looks.length > 0 && <><h2>{t("تلبسها مع", "Wear it with")}</h2><Looks looks={d.looks.map((l) => ({ title: l.occasion, items: l.items }))} /></>}
          <A className="btn" style={{ marginTop: 16 }} href={`/style?with=${it.id}`}>{t("نسّق لي طقمًا معها", "Build an outfit around it", "نسّقلي طقم معاها")}</A>
        </>
      )}
    </>
  );
}
