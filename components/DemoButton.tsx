"use client";
import { sendJson } from "@/lib/client";

export default function DemoButton() {
  return <button className="btn secondary auto" onClick={async () => { await sendJson("/api/me", { demo: true }); location.href = "/today"; }}>جرّب الدولاب التجريبي</button>;
}
