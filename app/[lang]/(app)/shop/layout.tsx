import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("لوحة المحل", "Shop dashboard");

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
