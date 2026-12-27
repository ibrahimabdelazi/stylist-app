import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("تسوّق بحسب دولابك", "Shop for your wardrobe");

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
