"use client";
import { useLang } from "./Lang";
import { sendJson } from "@/lib/client";

export default function DemoButton() {
  const { t, to } = useLang();
  return <button className="btn secondary auto" onClick={async () => { await sendJson("/api/me", { demo: true }); location.href = to("/today"); }}>{t("جرّب الدولاب التجريبي", "Try the sample wardrobe")}</button>;
}
