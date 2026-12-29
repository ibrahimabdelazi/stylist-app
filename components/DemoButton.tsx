"use client";
import { useLang } from "./Lang";
import { sendJson } from "@/lib/client";
import { HAS_SAMPLES } from "@/lib/site";

export default function DemoButton() {
  const { t, to } = useLang();
  if (!HAS_SAMPLES) return null;
  return <button className="btn secondary auto" onClick={async () => { await sendJson("/api/me", { demo: true }); location.href = to("/today"); }}>{t("جرّب الدولاب التجريبي", "Try the sample wardrobe")}</button>;
}
