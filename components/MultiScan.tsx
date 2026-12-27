"use client";
// كذا قطعة من صورة واحدة: صورة، مراجعة القايمة، وحفظ الكل
import { useState } from "react";
import PieceFields, { type PieceValues } from "./PieceFields";
import { crop, cropTight, toCanvas, toJpeg } from "@/lib/photo";
import { removeBackground } from "@/lib/cutout";
import { SCAN_EDGE, type Piece } from "@/lib/scan";

interface Photo { blob: Blob; url: string }
interface Row extends PieceValues, Photo { key: string; original: Photo; clean?: Photo; on: boolean; open: boolean }

const photoOf = (blob: Blob): Photo => ({ blob, url: URL.createObjectURL(blob) });

export default function MultiScan({ onSaved }: { onSaved: () => void }) {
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
    setErr(""); setDone(""); setBusy("بندوّر على القطع في الصورة...");
    try {
      const photo = await toCanvas(f, SCAN_EDGE);
      const fd = new FormData();
      fd.append("image", await toJpeg(photo), "photo.jpg"); fd.append("width", String(photo.width)); fd.append("height", String(photo.height));
      const r = await fetch("/api/scan", { method: "POST", body: fd }).then((r) => r.json());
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
    setErr(""); setBusy("بنحفظ...");
    try {
      const fd = new FormData();
      fd.append("items", JSON.stringify(chosen.map(({ name, category, color, formality, gender }) => ({ name, category, color, formality, gender }))));
      chosen.forEach((r, i) => fd.append(`image${i}`, r.blob, "piece"));
      const r = await fetch("/api/items/batch", { method: "POST", body: fd }).then((r) => r.json());
      if (r.error) throw new Error(r.error);
      setDone(`اتضاف لدولابك ${r.items.length} قطع.`); clear(); onSaved();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(""); }
  }

  return (
    <div className="card">
      {!rows.length && (
        <>
          <p className="muted" style={{ marginTop: 0 }}>افرد 5 أو 6 قطع جنب بعض وصوّرهم من فوق مرة واحدة.</p>
          <label className="btn" style={{ margin: 0 }}>
            صوّر كذا قطعة مرة واحدة
            <input type="file" accept="image/*" onChange={pick} disabled={!!busy} style={{ display: "none" }} />
          </label>
        </>
      )}
      {rows.length > 0 && (
        <>
          <h2 style={{ marginTop: 0 }}>لقينا {rows.length} قطع</h2>
          <p className="muted">راجعهم، وشيل العلامة من أي قطعة مش عايزها.</p>
          {rows.map((r, i) => (
            <div className="piece" key={r.key}>
              <div className="row">
                <input type="checkbox" checked={r.on} onChange={(e) => patch(i, { on: e.target.checked })} aria-label={`إضافة ${r.name}`} />
                <img className="thumb" src={r.url} alt={r.name} />
                <div className="who"><b>{r.name}</b><div className="muted">{r.color}</div></div>
                <button className="chip" aria-expanded={r.open} onClick={() => patch(i, { open: !r.open })}>{r.open ? "تمام" : "تعديل"}</button>
              </div>
              {r.open && r.clean && <button className="link" onClick={() => patch(i, r.url === r.clean!.url ? r.original : r.clean!)}>{r.url === r.clean.url ? "القص مش مظبوط؟ رجّع الصورة الأصلية" : "شيل الخلفية تاني"}</button>}
              {r.open && <PieceFields value={r} onChange={(k, v) => patch(i, { [k]: v })} />}
            </div>
          ))}
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn" onClick={save} disabled={!!busy || !chosen.length}>ضيف المختار ({chosen.length})</button>
            <button className="btn secondary" onClick={clear} disabled={!!busy}>إلغاء</button>
          </div>
        </>
      )}
      <div role="status">{busy && <p className="muted">{busy}</p>}{done && <p>{done}</p>}</div>
      {err && <p className="error" role="alert">{err}</p>}
    </div>
  );
}
