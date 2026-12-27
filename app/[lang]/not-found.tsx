"use client";
import { A, useLang } from "@/components/Lang";

export default function NotFound() {
  const { t } = useLang();
  return (
    <main className="app bare">
      <h1>{t("هذه الصفحة غير موجودة", "This page doesn't exist")}</h1>
      <p>{t("ربما تغيّر الرابط أو كُتب خطأ.", "The link may have changed or been mistyped.")}</p>
      <A className="btn" href="/">{t("الصفحة الرئيسية", "Home page")}</A>
    </main>
  );
}
