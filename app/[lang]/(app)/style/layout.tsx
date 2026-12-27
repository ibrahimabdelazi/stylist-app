import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("نسّق لي", "Style me");

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
