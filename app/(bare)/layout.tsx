export default function BareLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="top"><a href="/"><img src="/brand/stylisti-lockup.svg" alt="Stylisti، الصفحة الرئيسية" width={122} height={40} /></a></header>
      <main className="app bare">{children}</main>
    </>
  );
}
