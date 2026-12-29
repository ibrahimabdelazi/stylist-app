import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("أصدقائي", "Friends", "أصحابي");

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
