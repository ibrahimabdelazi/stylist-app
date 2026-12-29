import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("أصدقائي", "Friends");

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
