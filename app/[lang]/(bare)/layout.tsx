import { A } from "@/components/Lang";

export default function BareLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="top"><A href="/"><img src="/brand/stylisti-lockup.svg" alt="Stylisti" width={122} height={40} /></A></header>
      <main className="app bare">{children}</main>
    </>
  );
}
