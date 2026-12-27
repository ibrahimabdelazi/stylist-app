// العربي على / والإنجليزي على /en. جوه الكود الاتنين نفس الصفحات تحت app/[lang].
import { NextResponse, type NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const url = req.nextUrl.clone(), first = url.pathname.split("/")[1];
  if (first === "en") return NextResponse.next();
  if (first === "ar") { // لينك واحد بس لكل صفحة
    url.pathname = url.pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  url.pathname = `/ar${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.rewrite(url);
}
// الـ API والملفات اللي ليها امتداد مش محتاجين لغة
export const config = { matcher: ["/((?!api/|_next/|.*\\.).*)"] };
