import { appMeta } from "@/lib/site";

export const generateMetadata = appMeta("أشتريها أم لا؟", "Should I buy it?");

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
