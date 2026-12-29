import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("اليوم", "Today", "النهارده");

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
