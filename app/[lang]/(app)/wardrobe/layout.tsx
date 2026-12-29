import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("دولابي", "My wardrobe");

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
