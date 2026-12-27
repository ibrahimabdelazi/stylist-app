// عنوان الصفحات الداخلية مع زرار رجوع
import Icon from "./Icon";

export default function TopBar({ title, back, onBack, children }: { title: string; back?: string; onBack?: () => void; children?: React.ReactNode }) {
  return (
    <div className="topBar">
      {onBack ? <button className="round" aria-label="رجوع" onClick={onBack}><Icon name="back" /></button> : <a className="round" aria-label="رجوع" href={back}><Icon name="back" /></a>}
      <h1>{title}</h1>
      {children}
    </div>
  );
}
