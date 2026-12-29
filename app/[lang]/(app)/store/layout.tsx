import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("تسوّق ما يناسب دولابك", "Shop for your wardrobe", "تسوّق على حسب دولابك");

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
