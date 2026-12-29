// العربي على / والإنجليزي على /en. جوه الكود كلهم نفس الصفحات تحت app/[lang].
// العربي ليه طريقتين كلام على نفس اللينك: المصري (eg) لو الكوكي words=eg، وغير كده العربي السهل (ar). جوجل مالوش كوكي فبيشوف السهل.
import { NextResponse, type NextRequest } from "next/server";
import { WORDS_KEY } from "@/lib/words";

export function proxy(req: NextRequest) {
  const url = req.nextUrl.clone(), first = url.pathname.split("/")[1];
  if (first === "en") return NextResponse.next();
  if (first === "ar" || first === "eg") { // لينك واحد بس لكل صفحة
    url.pathname = url.pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  url.pathname = `/${req.cookies.get(WORDS_KEY)?.value === "eg" ? "eg" : "ar"}${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.rewrite(url);
}
// الـ API والملفات اللي ليها امتداد مش محتاجين لغة
export const config = { matcher: ["/((?!api/|_next/|.*\\.).*)"] };
