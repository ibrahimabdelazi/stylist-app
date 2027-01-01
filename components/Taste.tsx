"use client";
// "عجبني" و"مش ذوقي" تحت الطقم، ومع الرفض سبب بضغطة واحدة
import { useState } from "react";
import { useLang } from "./Lang";
import { sendJson } from "@/lib/client";
import { COLOR_HEX, colorName } from "@/lib/colors";
import type { Item } from "@/lib/types";

interface Props { items: Item[]; occasion: string; liked: boolean | null; onChange: (liked: boolean | null) => void }

export default function Taste({ items, occasion, liked, onChange }: Props) {
  const { t, lang } = useLang();
  const [why, setWhy] = useState(""); const [err, setErr] = useState("");
  async function send(next: boolean | null, reason?: string, color?: string) {
    const r = await sendJson("/api/votes", { itemIds: items.map((i) => i.id), occasion, liked: next, why: reason, color });
    setErr(r.error ?? ""); if (r.error) return;
    setWhy(reason ? reason + (color ?? "") : ""); onChange(next);
  }
  const REASONS: Array<[string, string]> = [["match", t("القطع لا تناسب بعضها", "The pieces don't go together", "القطع مش لايقة على بعض")], ["formal", t("رسمي أكثر من اللازم", "Too dressy", "رسمي زيادة")], ["casual", t("يحتاج أن يكون أكثر رسمية", "Not dressy enough", "محتاج يبقى رسمي أكتر")]];
  const thanks = t("شكرًا، سنراعي ذلك في الأطقم القادمة.", "Thanks, we'll use that in your next outfits.", "شكرًا، هناخد بالنا من ده في الأطقم الجاية.");
  return (
    <div className="taste">
      <div className="chips">
        <button className={`chip ${liked === true ? "on" : ""}`} aria-pressed={liked === true} onClick={() => send(liked === true ? null : true)}>{t("أعجبني", "I like it", "عجبني")}</button>
        <button className={`chip ${liked === false ? "on" : ""}`} aria-pressed={liked === false} onClick={() => send(liked === false ? null : false)}>{t("ليس ذوقي", "Not my taste", "مش ذوقي")}</button>
      </div>
      {liked === false && <>
        <p className="muted">{t("ما الذي لم يعجبك؟", "What didn't you like?", "إيه اللي مش عاجبك؟")}</p>
        <div className="chips">
          {[...new Set(items.map((i) => i.color))].map((c) => <button key={c} className={`chip dot ${why === "color" + c ? "on" : ""}`} aria-pressed={why === "color" + c} onClick={() => send(false, "color", c)}><i style={{ background: COLOR_HEX[c] }} />{colorName(c, lang)}</button>)}
          {REASONS.map(([k, text]) => <button key={k} className={`chip ${why === k ? "on" : ""}`} aria-pressed={why === k} onClick={() => send(false, k)}>{text}</button>)}
        </div>
      </>}
      <p className={err ? "error" : "muted"} role="status">{err || (liked === true || why ? thanks : "")}</p>
    </div>
  );
}
