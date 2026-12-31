"use client";
// فورم إضافة قطعة: صورة من الكاميرا، تعرّف تلقائي، وتأكيد البيانات
import { useRef, useState } from "react";
import { useLang } from "./Lang";
import { api, sendJson } from "@/lib/client";
import { currencyLabel } from "@/lib/countries";
import Icon from "./Icon";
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
    setErr(""); setNote(""); setBusy(t("نرفع الصورة ونتعرف على القطعة...", "Uploading and recognizing the piece...", "بنرفع الصورة ونتعرف على القطعة..."));
    const mine = ++turn.current;
    try {
      const photo = await toCanvas(f, 1024);
      const fd = new FormData(); fd.append("image", await toJpeg(photo), "photo.jpg");
      const r = await api("/api/classify", { method: "POST", body: fd });
      if (r.error) throw new Error(r.error);
      const g = r.guess;
      if (g && !g.isClothing) setNote(t("يبدو أن الصورة ليست لقطعة ملابس. راجع البيانات.", "This doesn't look like a piece of clothing. Check the details.", "شكل الصورة دي مافيهاش قطعة لبس. راجع البيانات."));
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
      setBusy(t("نقارنها بدولابك...", "Comparing it with your wardrobe...", "بنقارنها بدولابك..."));
      const e = await onSubmit(d);
      setBusy("");
      if (e) return setErr(e);
      return close();
    }
    setBusy(t("نحفظ...", "Saving...", "بنحفظ..."));
    const r = await sendJson("/api/items", { ...d, source: shop ? "shop" : "wardrobe" });
    setBusy("");
    if (r.error) return setErr(r.error);
    close(); onSaved?.();
  }

  return (
    <div className="card">
      {!d && (
        <div className="stack" style={{ margin: 0 }}>
          <label className="btn" style={{ margin: 0 }}>
            <Icon name="cam" size={20} />{pickLabel ?? t("صوّر قطعة جديدة", "Photograph a piece")}
            <input type="file" accept="image/*" capture="environment" onChange={pick} style={{ display: "none" }} />
          </label>
          {onSubmit && (
            <label className="btn secondary" style={{ margin: 0 }}>
              {t("اختر من الصور", "Choose from your photos", "اختار من الصور")}
              <input type="file" accept="image/*" onChange={pick} style={{ display: "none" }} />
            </label>
          )}
        </div>
      )}
      {busy && <p className="muted">{busy}</p>}
      {note && <p className="muted">{note}</p>}
      {!d && err && <p className="error" role="alert">{err}</p>}
      {d && (
        <>
          <img className="thumb" style={{ width: 140 }} src={`/api/img/${d.image}`} alt="" />
          <div role="status">
            {cut === "working" && <p className="muted">{t("نزيل خلفية الصورة. أكمل البيانات حتى ننتهي.", "Removing the background. You can fill in the details meanwhile.", "بنشيل خلفية الصورة. كمّل البيانات لحد ما نخلص.")}</p>}
            {typeof cut === "object" && <button className="link" onClick={() => set("image", d.image === cut.clean ? cut.original : cut.clean)}>{d.image === cut.clean ? t("القص غير دقيق؟ ارجع إلى الصورة الأصلية", "Cut-out not right? Use the original photo", "القص مش مظبوط؟ رجّع الصورة الأصلية") : t("أزل الخلفية مرة أخرى", "Remove the background again", "شيل الخلفية تاني")}</button>}
          </div>
          <PieceFields value={d} onChange={set} />
          {shop && (
            <>
              <label>{t("السعر", "Price")} ({currencyLabel(shop.currency, lang)})<input inputMode="numeric" value={d.price} onChange={(e) => set("price", e.target.value)} /></label>
              <label>{t("المقاسات (افصل بينها بفاصلة)", "Sizes (separate with commas)", "المقاسات (افصل بينهم بفاصلة)")}<input value={d.sizes} onChange={(e) => set("sizes", e.target.value)} placeholder="M, L, XL" /></label>
              <label>{t("رابط المنتج (اختياري)", "Product link (optional)")}<input dir="ltr" value={d.link} onChange={(e) => set("link", e.target.value)} placeholder="https://" /></label>
              <label>{t("عنوان مختلف عن عنوان المحل (اختياري)", "Address, if different from the shop (optional)", "عنوان غير عنوان المحل (اختياري)")}<input value={d.address} onChange={(e) => set("address", e.target.value)} /></label>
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
