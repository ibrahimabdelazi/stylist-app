import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("ستايلي", "My style");

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
