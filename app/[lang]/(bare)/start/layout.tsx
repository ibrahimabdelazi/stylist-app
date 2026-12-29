import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("ابدأ دولابك", "Start your wardrobe");

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
