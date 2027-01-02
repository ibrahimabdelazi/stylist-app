import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("مراجعة المحلات", "Shop review");
export default function AdminLayout({ children }: { children: React.ReactNode }) { return children; }
