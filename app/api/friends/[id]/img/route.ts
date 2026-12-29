// صور المحادثة لطرفيها بس. اسم الملف الأصلي مبيظهرش، عشان الصورة تقف لو الصداقة اتلغت أو الإذن اتسحب.
import { readDB } from "@/lib/db";
import { seatOf } from "@/lib/friends";
import { imageResponse } from "@/lib/images";
import { getUserId } from "@/lib/session";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const db = readDB(), s = seatOf(db.chats, (await params).id, await getUserId(false)), q = new URL(req.url).searchParams, item = q.get("item");
  const image = !s ? undefined
    : item ? (s.friend.open ? db.items.find((i) => i.id === item && i.source === "wardrobe" && i.owner === s.friend.uid)?.image : undefined)
    : s.chat.messages.find((m) => m.n === Number(q.get("m")))?.looks?.[Number(q.get("o"))]?.parts[Number(q.get("i"))]?.image;
  return image ? imageResponse(image, "private, max-age=300") : new Response("not found", { status: 404 });
}
