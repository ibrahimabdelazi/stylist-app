import SiteNav from "@/components/SiteNav";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="site wrap">
        <a href="/"><img src="/brand/stylisti-lockup.svg" alt="Stylisti، الصفحة الرئيسية" width={122} height={40} /></a>
        <SiteNav />
        <a className="btn secondary" href="/today">ادخل دولابك</a>
      </header>
      <main className="site">{children}</main>
      <footer className="site"><div className="wrap">
        <b>ستايليستي</b>
        <a href="/studio">جرّب التنسيق</a><a href="/alwan">تنسيق الألوان</a><a href="/blog">المدونة</a><a href="/blog/malabis-hodoor-alfarah">ملابس الأفراح</a><a href="/blog/malabis-aldawam">ملابس العمل</a><a href="/blog/malabis-ramadan">ملابس رمضان</a><a href="/shops">للمحلات</a><a href="/privacy">الخصوصية</a>
      </div></footer>
    </>
  );
}
