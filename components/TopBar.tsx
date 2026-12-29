"use client";
// عنوان الصفحات الداخلية مع زرار رجوع
import Icon from "./Icon";
import { A, useLang } from "./Lang";

export default function TopBar({ title, back, onBack, children }: { title: string; back?: string; onBack?: () => void; children?: React.ReactNode }) {
  const { t } = useLang(), label = t("رجوع", "Back");
  return (
    <div className="topBar">
      {onBack ? <button className="round" aria-label={label} onClick={onBack}><Icon name="back" /></button> : <A className="round" aria-label={label} href={back!}><Icon name="back" /></A>}
      <h1>{title}</h1>
      {children}
    </div>
  );
}
