"use client";
// فورم إضافة قطعة: صورة من الكاميرا، تعرّف تلقائي، وتأكيد البيانات
import { useRef, useState } from "react";
import PieceFields, { type PieceValues } from "./PieceFields";
import { toCanvas, toJpeg } from "@/lib/photo";
import { removeBackground } from "@/lib/cutout";

export interface Draft extends PieceValues { image: string; price?: string; sizes?: string; link?: string; address?: string }

interface Props {
  shop?: boolean;
  onSaved?: () => void;
  onSubmit?: (d: Draft) => Promise<string | void>; // بدل الحفظ. بترجّع رسالة لو فيه غلط
  pickLabel?: string;
  submitLabel?: string;
  preview?: (d: Draft) => React.ReactNode; // "كده هيظهر للعميل"
}

export default function ItemEditor({ shop, onSaved, onSubmit, pickLabel = "صوّر قطعة جديدة", submitLabel = "حفظ", preview }: Props) {
  const [d, setD] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(""); const [err, setErr] = useState(""); const [note, setNote] = useState("");
  const [cut, setCut] = useState<"" | "working" | { original: string; clean: string }>(""); // شيل الخلفية
  const turn = useRef(0); // عشان نتيجة صورة قديمة متنزلش على صورة جديدة
  const set = (k: keyof Draft, v: string | number) => setD((x) => (x ? { ...x, [k]: v } : x));

  const close = () => { turn.current++; setCut(""); setD(null); };

  async function clean(photo: HTMLCanvasElement, original: string, mine: number) {
    setCut("working");
    const blob = await removeBackground(photo);
    let image = "";
    if (blob) {
      const fd = new FormData(); fd.append("image", blob, "piece");
      image = await fetch("/api/image", { method: "POST", body: fd }).then((r) => r.json()).then((r) => r.image ?? "", () => "");
    }
    if (mine !== turn.current) return;
    if (image) set("image", image);
    setCut(image ? { original, clean: image } : "");
  }

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    setErr(""); setNote(""); setBusy("بنرفع الصورة ونتعرف عليها...");
    const mine = ++turn.current;
    try {
      const photo = await toCanvas(f, 1024);
      const fd = new FormData(); fd.append("image", await toJpeg(photo), "photo.jpg");
      const r = await fetch("/api/classify", { method: "POST", body: fd }).then((r) => r.json());
      if (r.error) throw new Error(r.error);
      const g = r.guess;
      if (g && !g.isClothing) setNote("مش واضح إن دي قطعة لبس. اتأكد من البيانات.");
      else if (r.note) setNote(r.note);
      setD({ image: r.image, name: g?.name ?? "", category: g?.category ?? "top", color: g?.color ?? "أبيض", formality: g?.formality ?? 3, gender: g?.gender ?? "unisex", price: "", sizes: "", link: "", address: "" });
      void clean(photo, r.image, mine);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(""); e.target.value = ""; }
  }

  async function save() {
    if (!d) return;
    setErr("");
    if (onSubmit) {
      if (!d.name.trim()) return setErr("اكتب اسم القطعة");
      setBusy("بنقارنها بدولابك...");
      const e = await onSubmit(d).catch(() => "حصلت مشكلة في الاتصال. جرّب تاني.");
      setBusy("");
      if (e) return setErr(e);
      return close();
    }
    setBusy("بنحفظ...");
    const r = await fetch("/api/items", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...d, source: shop ? "shop" : "wardrobe" }) }).then((r) => r.json());
    setBusy("");
    if (r.error) return setErr(r.error);
    close(); onSaved?.();
  }

  return (
    <div className="card">
      {!d && (
        <label className="btn" style={{ margin: 0 }}>
          {pickLabel}
          <input type="file" accept="image/*" capture={onSubmit ? undefined : "environment"} onChange={pick} style={{ display: "none" }} />
        </label>
      )}
      {busy && <p className="muted">{busy}</p>}
      {note && <p className="muted">{note}</p>}
      {!d && err && <p className="error" role="alert">{err}</p>}
      {d && (
        <>
          <img className="thumb" style={{ width: 140 }} src={`/api/img/${d.image}`} alt="" />
          <div role="status">
            {cut === "working" && <p className="muted">بنشيل خلفية الصورة. تقدر تكمّل البيانات لحد ما نخلص.</p>}
            {typeof cut === "object" && <button className="link" onClick={() => set("image", d.image === cut.clean ? cut.original : cut.clean)}>{d.image === cut.clean ? "القص مش مظبوط؟ رجّع الصورة الأصلية" : "شيل الخلفية تاني"}</button>}
          </div>
          <PieceFields value={d} onChange={set} />
          {shop && (
            <>
              <label>السعر (جنيه)<input inputMode="numeric" value={d.price} onChange={(e) => set("price", e.target.value)} /></label>
              <label>المقاسات (افصل بفاصلة)<input value={d.sizes} onChange={(e) => set("sizes", e.target.value)} placeholder="M, L, XL" /></label>
              <label>لينك المنتج أونلاين (اختياري)<input dir="ltr" value={d.link} onChange={(e) => set("link", e.target.value)} placeholder="https://" /></label>
              <label>عنوان مختلف عن عنوان المحل (اختياري)<input value={d.address} onChange={(e) => set("address", e.target.value)} /></label>
            </>
          )}
          {preview?.(d)}
          {err && <p className="error" role="alert">{err}</p>}
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn" onClick={save} disabled={!!busy}>{submitLabel}</button>
            <button className="btn secondary" onClick={close}>إلغاء</button>
          </div>
        </>
      )}
    </div>
  );
}
