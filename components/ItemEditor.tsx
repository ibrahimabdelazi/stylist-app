"use client";
// فورم إضافة قطعة: صورة من الكاميرا، تعرّف تلقائي، وتأكيد البيانات
import { useState } from "react";
import { COLOR_FAMILIES } from "@/lib/colors";
import { CATEGORY_AR, type Category } from "@/lib/types";

const FORMALITY = ["", "كاجوال جدًا", "كاجوال", "سمارت كاجوال", "رسمي", "رسمي جدًا"];

// بنصغّر الصورة على الموبايل قبل الرفع (أسرع وأرخص)
async function shrink(file: File, max = 1024): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b!), "image/jpeg", 0.85));
}

export interface Draft { image: string; name: string; category: Category; color: string; formality: number; gender: string; price?: string; sizes?: string; link?: string; address?: string }

export default function ItemEditor({ shop, onSaved }: { shop?: boolean; onSaved: () => void }) {
  const [d, setD] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(""); const [err, setErr] = useState(""); const [note, setNote] = useState("");
  const set = (k: keyof Draft, v: string | number) => setD((x) => (x ? { ...x, [k]: v } : x));

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    setErr(""); setNote(""); setBusy("بنرفع الصورة ونتعرف عليها...");
    try {
      const fd = new FormData(); fd.append("image", await shrink(f), "photo.jpg");
      const r = await fetch("/api/classify", { method: "POST", body: fd }).then((r) => r.json());
      if (r.error) throw new Error(r.error);
      const g = r.guess;
      if (g && !g.isClothing) setNote("مش واضح إن دي قطعة لبس. اتأكد من البيانات.");
      else if (r.note) setNote(r.note);
      setD({ image: r.image, name: g?.name ?? "", category: g?.category ?? "top", color: g?.color ?? "أبيض", formality: g?.formality ?? 3, gender: g?.gender ?? "unisex", price: "", sizes: "", link: "", address: "" });
    } catch (e) { setErr((e as Error).message); } finally { setBusy(""); e.target.value = ""; }
  }

  async function save() {
    if (!d) return;
    setBusy("بنحفظ..."); setErr("");
    const r = await fetch("/api/items", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...d, source: shop ? "shop" : "wardrobe" }) }).then((r) => r.json());
    setBusy("");
    if (r.error) return setErr(r.error);
    setD(null); onSaved();
  }

  return (
    <div className="card">
      {!d && (
        <label className="btn" style={{ color: "#fff", margin: 0 }}>
          📷 صوّر قطعة جديدة
          <input type="file" accept="image/*" capture="environment" onChange={pick} style={{ display: "none" }} />
        </label>
      )}
      {busy && <p className="muted">{busy}</p>}
      {note && <p className="muted">{note}</p>}
      {err && <p className="error">{err}</p>}
      {d && (
        <>
          <img className="thumb" style={{ width: 140 }} src={`/api/img/${d.image}`} alt="" />
          <label>اسم القطعة</label>
          <input value={d.name} onChange={(e) => set("name", e.target.value)} placeholder="مثلًا: قميص أبيض كلاسيك" />
          <label>النوع</label>
          <select value={d.category} onChange={(e) => set("category", e.target.value)}>
            {Object.entries(CATEGORY_AR).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <label>اللون</label>
          <select value={d.color} onChange={(e) => set("color", e.target.value)}>
            {COLOR_FAMILIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <label>الرسمية</label>
          <select value={d.formality} onChange={(e) => set("formality", Number(e.target.value))}>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{FORMALITY[n]}</option>)}
          </select>
          <label>لمين</label>
          <select value={d.gender} onChange={(e) => set("gender", e.target.value)}>
            <option value="men">رجالي</option><option value="women">حريمي</option><option value="unisex">الاتنين</option>
          </select>
          {shop && (
            <>
              <label>السعر (جنيه)</label>
              <input inputMode="numeric" value={d.price} onChange={(e) => set("price", e.target.value)} />
              <label>المقاسات (افصل بفاصلة)</label>
              <input value={d.sizes} onChange={(e) => set("sizes", e.target.value)} placeholder="M, L, XL" />
              <label>لينك المنتج أونلاين (اختياري)</label>
              <input dir="ltr" value={d.link} onChange={(e) => set("link", e.target.value)} placeholder="https://" />
              <label>عنوان مختلف عن عنوان المحل (اختياري)</label>
              <input value={d.address} onChange={(e) => set("address", e.target.value)} />
            </>
          )}
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn" onClick={save} disabled={!!busy}>حفظ</button>
            <button className="btn secondary" onClick={() => setD(null)}>إلغاء</button>
          </div>
        </>
      )}
    </div>
  );
}
