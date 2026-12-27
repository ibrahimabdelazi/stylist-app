import { notFound } from "next/navigation";

// أي لينك مش معروف يفتح صفحة "غير موجودة" بلغته
export default function Missing() { notFound(); }
