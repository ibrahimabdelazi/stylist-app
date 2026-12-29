"use client";
import { A, useLang } from "@/components/Lang";
import { useEffect, useState } from "react";
import Closet from "@/components/Closet";
import ExampleOutfit from "@/components/ExampleOutfit";
import Icon from "@/components/Icon";
import ItemEditor from "@/components/ItemEditor";
import MultiScan from "@/components/MultiScan";
import { getJson } from "@/lib/client";
import { pieceCount } from "@/lib/wardrobe";
import type { Item } from "@/lib/types";

export default function Wardrobe() {
  const { t, lang } = useLang();
  const [items, setItems] = useState<Array<Item & { idle: boolean }> | null>(null); const [err, setErr] = useState("");
  const [adding, setAdding] = useState(false);
  const load = () => getJson("/api/items?source=wardrobe").then((r) => { if (r.items) setItems(r.items); setErr(r.error ?? ""); });
  useEffect(() => { setAdding(new URLSearchParams(location.search).has("add")); load(); }, []);
  const saved = () => { setAdding(true); load(); }; // الفورم يفضل مفتوح للقطعة اللي بعدها
  const empty = items?.length === 0;
  return (
    <div className="wide">
      <div className="row pageHead">
        <div><h1>{t("دولابي", "My wardrobe")}</h1>{!!items?.length && <span className="muted">{pieceCount(items.length, lang)}</span>}</div>
        {!!items?.length && <button className={`round main ${adding ? "open" : ""}`} aria-expanded={adding} aria-label={adding ? t("إغلاق الإضافة", "Close", "قفل الإضافة") : t("أضف قطعًا", "Add pieces", "ضيف قطع")} onClick={() => setAdding(!adding)}><Icon name={adding ? "x" : "plus"} /></button>}
      </div>
      {err && <p className="error" role="alert">{err}</p>}
      {!items && !err && <p className="muted" role="status">{t("نفتح دولابك...", "Opening your wardrobe...", "بنفتح دولابك...")}</p>}
      {empty && !adding && <ExampleOutfit onAdd={() => setAdding(true)} />}
      {empty && <p>{t("ابدأ بـ 5 أو 6 قطع تلبسها كثيرًا، وسنعلقها هنا. وإذا كنت لا تريد التصوير الآن،", "Start with 5 or 6 pieces you wear a lot and we'll hang them here. No photos right now?", "ابدأ بـ 5 أو 6 قطع بتلبسهم كتير، وهنعلقهم هنا. ولو مش عايز تصوّر دلوقتي،")} <A href="/start">{t("اختر ما عندك من القائمة", "Tick what you own", "اختار اللي عندك من القايمة")}</A>.</p>}
      {adding && <div className="adders"><MultiScan onSaved={saved} /><ItemEditor onSaved={saved} /></div>}
      {!!items?.length && <Closet items={items} />}
      {(items?.length ?? 0) >= 3 && <A className="btn" style={{ marginTop: 20 }} href="/style">{t("نسّق لي طقمًا", "Style me", "نسّقلي طقم")}</A>}
    </div>
  );
}
