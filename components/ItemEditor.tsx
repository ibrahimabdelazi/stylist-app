"use client";
// فورم إضافة قطعة: صورة من الكاميرا، تعرّف تلقائي، وتأكيد البيانات
import { useRef, useState } from "react";
import { useLang } from "./Lang";
import { api, sendJson } from "@/lib/client";
import { currencyLabel } from "@/lib/countries";
import PieceFields, { type PieceValues } from "./PieceFields";
import { toCanvas, toJpeg } from "@/lib/photo";
import { removeBackground } from "@/lib/cutout";

export interface Draft extends PieceValues { image: string; price?: string; sizes?: string; link?: string; address?: string }

interface Props {
  shop?: { currency: string }; // عملة أسعار المحل
  onSaved?: () => void;
  onSubmit?: (d: Draft) => Promise<string | void>; // بدل الحفظ. بترجّع رسالة لو فيه غلط
  pickLabel?: string;
  submitLabel?: string;
  preview?: (d: Draft) => React.ReactNode; // "كده هيظهر للعميل"
}

export default function ItemEditor({ shop, onSaved, onSubmit, pickLabel, submitLabel, preview }: Props) {
  const { t, lang } = useLang();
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
      image = (await api("/api/image", { method: "POST", body: fd })).image ?? "";
    }
    if (mine !== turn.current) return;
    if (image) set("image", image);
    setCut(image ? { original, clean: image } : "");
  }

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    setErr(""); setNote(""); setBusy(t("نرفع الصورة ونتعرف على القطعة...", "Uploading and recognizing the piece..."));
    const mine = ++turn.current;
    try {
      const photo = await toCanvas(f, 1024);
      const fd = new FormData(); fd.append("image", await toJpeg(photo), "photo.jpg");
      const r = await api("/api/classify", { method: "POST", body: fd });
      if (r.error) throw new Error(r.error);
      const g = r.guess;
      if (g && !g.isClothing) setNote(t("لا يبدو أن في الصورة قطعة ملابس. تأكد من البيانات.", "This doesn't look like a piece of clothing. Check the details."));
      else if (r.note) setNote(r.note);
      setD({ image: r.image, name: g?.name ?? "", category: g?.category ?? "top", color: g?.color ?? "أبيض", formality: g?.formality ?? 3, gender: g?.gender ?? "unisex", price: "", sizes: "", link: "", address: "" });
      void clean(photo, r.image, mine);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(""); e.target.value = ""; }
  }

  async function save() {
    if (!d) return;
    setErr("");
    if (onSubmit) {
      if (!d.name.trim()) return setErr(t("اكتب اسم القطعة", "Enter a name for the piece"));
      setBusy(t("نقارنها بدولابك...", "Comparing it with your wardrobe..."));
      const e = await onSubmit(d);
      setBusy("");
      if (e) return setErr(e);
      return close();
    }
    setBusy(t("نحفظ...", "Saving..."));
    const r = await sendJson("/api/items", { ...d, source: shop ? "shop" : "wardrobe" });
    setBusy("");
    if (r.error) return setErr(r.error);
    close(); onSaved?.();
  }

  return (
    <div className="card">
      {!d && (
        <label className="btn" style={{ margin: 0 }}>
          {pickLabel ?? t("صوّر قطعة جديدة", "Photograph a piece")}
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
            {cut === "working" && <p className="muted">{t("نزيل خلفية الصورة. يمكنك إكمال البيانات حتى ننتهي.", "Removing the background. You can fill in the details meanwhile.")}</p>}
            {typeof cut === "object" && <button className="link" onClick={() => set("image", d.image === cut.clean ? cut.original : cut.clean)}>{d.image === cut.clean ? t("القص غير دقيق؟ أعد الصورة الأصلية", "Cut-out not right? Use the original photo") : t("أزل الخلفية من جديد", "Remove the background again")}</button>}
          </div>
          <PieceFields value={d} onChange={set} />
          {shop && (
            <>
              <label>{t("السعر", "Price")} ({currencyLabel(shop.currency, lang)})<input inputMode="numeric" value={d.price} onChange={(e) => set("price", e.target.value)} /></label>
              <label>{t("المقاسات (افصل بينها بفاصلة)", "Sizes (separate with commas)")}<input value={d.sizes} onChange={(e) => set("sizes", e.target.value)} placeholder="M, L, XL" /></label>
              <label>{t("رابط المنتج (اختياري)", "Product link (optional)")}<input dir="ltr" value={d.link} onChange={(e) => set("link", e.target.value)} placeholder="https://" /></label>
              <label>{t("عنوان مختلف عن عنوان المحل (اختياري)", "Address, if different from the shop (optional)")}<input value={d.address} onChange={(e) => set("address", e.target.value)} /></label>
            </>
          )}
          {preview?.(d)}
          {err && <p className="error" role="alert">{err}</p>}
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn" onClick={save} disabled={!!busy}>{submitLabel ?? t("حفظ", "Save")}</button>
            <button className="btn secondary" onClick={close}>{t("إلغاء", "Cancel")}</button>
          </div>
        </>
      )}
    </div>
  );
}
