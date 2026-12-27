import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("اليوم", "Today");

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
