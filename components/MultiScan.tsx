"use client";
// كذا قطعة من صورة واحدة: صورة، مراجعة القايمة، وحفظ الكل
import { useState } from "react";
import { useLang } from "./Lang";
import { api } from "@/lib/client";
import { colorName } from "@/lib/colors";
import { pieceCount } from "@/lib/wardrobe";
import PieceFields, { type PieceValues } from "./PieceFields";
import { crop, cropTight, toCanvas, toJpeg } from "@/lib/photo";
import { removeBackground } from "@/lib/cutout";
import { SCAN_EDGE, type Piece } from "@/lib/scan";

interface Photo { blob: Blob; url: string }
interface Row extends PieceValues, Photo { key: string; original: Photo; clean?: Photo; on: boolean; open: boolean }

const photoOf = (blob: Blob): Photo => ({ blob, url: URL.createObjectURL(blob) });

export default function MultiScan({ onSaved }: { onSaved: () => void }) {
  const { t, lang } = useLang();
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(""); const [err, setErr] = useState(""); const [done, setDone] = useState("");
  const patch = (i: number, p: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...p } : r)));
  const clear = () => setRows((rs) => { rs.forEach((r) => [r.original, r.clean].forEach((p) => p && URL.revokeObjectURL(p.url))); return []; });
  const chosen = rows.filter((r) => r.on);

  // واحدة واحدة عشان الموبايل ميتقلش، والمستخدم بيراجع القايمة في نفس الوقت
  async function clean(found: Row[], photos: HTMLCanvasElement[]) {
    for (const [i, r] of found.entries()) {
      const blob = await removeBackground(photos[i], 480);
      if (!blob) continue;
      const cut = photoOf(blob);
      setRows((rs) => rs.map((x) => (x.key === r.key ? { ...x, ...cut, clean: cut } : x)));
    }
  }

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target, f = input.files?.[0]; if (!f) return;
    setErr(""); setDone(""); setBusy(t("نبحث عن القطع في الصورة...", "Looking for pieces in the photo...", "بندوّر على القطع في الصورة..."));
    try {
      const photo = await toCanvas(f, SCAN_EDGE);
      const fd = new FormData();
      fd.append("image", await toJpeg(photo), "photo.jpg"); fd.append("width", String(photo.width)); fd.append("height", String(photo.height));
      const r = await api("/api/scan", { method: "POST", body: fd });
      if (r.error) throw new Error(r.error);
      const pieces = r.pieces as Piece[];
      const found: Row[] = await Promise.all(pieces.map(async ({ box, ...p }) => {
        const original = photoOf(await toJpeg(crop(photo, box)));
        return { ...p, ...original, key: original.url, original, on: true, open: false };
      }));
      setRows(found);
      void clean(found, pieces.map((p) => cropTight(photo, p.box)));
    } catch (e) { setErr((e as Error).message); } finally { setBusy(""); input.value = ""; }
  }

  async function save() {
    setErr(""); setBusy(t("نحفظ...", "Saving...", "بنحفظ..."));
    try {
      const fd = new FormData();
      fd.append("items", JSON.stringify(chosen.map(({ name, category, color, formality, gender }) => ({ name, category, color, formality, gender }))));
      chosen.forEach((r, i) => fd.append(`image${i}`, r.blob, "piece"));
      const r = await api("/api/items/batch", { method: "POST", body: fd });
      if (r.error) throw new Error(r.error);
      setDone(t(`أضفنا ${pieceCount(r.items.length)} إلى دولابك.`, `Added ${pieceCount(r.items.length, lang)} to your wardrobe.`, `ضفنا ${pieceCount(r.items.length, lang)} لدولابك.`)); clear(); onSaved();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(""); }
  }

  return (
    <div className="card">
      {!rows.length && (
        <>
          <p className="muted" style={{ marginTop: 0 }}>{t("افرد 5 أو 6 قطع بجانب بعضها، وصوّرها من الأعلى مرة واحدة.", "Lay 5 or 6 pieces side by side and take one photo from above.", "افرد 5 أو 6 قطع جنب بعض، وصوّرهم من فوق مرة واحدة.")}</p>
          <label className="btn" style={{ margin: 0 }}>
            {t("صوّر عدة قطع مرة واحدة", "Photograph several at once", "صوّر كذا قطعة مرة واحدة")}
            <input type="file" accept="image/*" onChange={pick} disabled={!!busy} style={{ display: "none" }} />
          </label>
        </>
      )}
      {rows.length > 0 && (
        <>
          <h2 style={{ marginTop: 0 }}>{t(`وجدنا ${pieceCount(rows.length)}`, `We found ${pieceCount(rows.length, lang)}`, `لقينا ${pieceCount(rows.length, lang)}`)}</h2>
          <p className="muted">{t("راجعها، وأزل العلامة عن أي قطعة لا تريدها.", "Check them, and untick any you don't want.", "راجعهم، وشيل العلامة من على أي قطعة مش عايزها.")}</p>
          {rows.map((r, i) => (
            <div className="piece" key={r.key}>
              <div className="row">
                <input type="checkbox" checked={r.on} onChange={(e) => patch(i, { on: e.target.checked })} aria-label={t(`إضافة ${r.name}`, `Add ${r.name}`)} />
                <img className="thumb" src={r.url} alt={r.name} />
                <div className="who"><b>{r.name}</b><div className="muted">{colorName(r.color, lang)}</div></div>
                <button className="chip" aria-expanded={r.open} onClick={() => patch(i, { open: !r.open })}>{r.open ? t("تم", "Done", "تمام") : t("تعديل", "Edit")}</button>
              </div>
              {r.open && r.clean && <button className="link" onClick={() => patch(i, r.url === r.clean!.url ? r.original : r.clean!)}>{r.url === r.clean.url ? t("القص غير دقيق؟ ارجع إلى الصورة الأصلية", "Cut-out not right? Use the original photo", "القص مش مظبوط؟ رجّع الصورة الأصلية") : t("أزل الخلفية مرة أخرى", "Remove the background again", "شيل الخلفية تاني")}</button>}
              {r.open && <PieceFields value={r} onChange={(k, v) => patch(i, { [k]: v })} />}
            </div>
          ))}
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn" onClick={save} disabled={!!busy || !chosen.length}>{t("أضف ما اخترته", "Add selected", "ضيف اللي اخترته")} ({chosen.length})</button>
            <button className="btn secondary" onClick={clear} disabled={!!busy}>{t("إلغاء", "Cancel")}</button>
          </div>
        </>
      )}
      <div role="status">{busy && <p className="muted">{busy}</p>}{done && <p>{done}</p>}</div>
      {err && <p className="error" role="alert">{err}</p>}
    </div>
  );
}
