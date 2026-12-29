import { NextResponse } from "next/server";
import { readDB, update } from "@/lib/db";
import { getDeviceId } from "@/lib/session";
import { ctxOf, fail } from "@/lib/server";
import { findShare, viewShare, vote } from "@/lib/share";

const gone = (req: Request) => fail(ctxOf(req), 404, { ar: "هذا الرابط انتهى أو غير صحيح.", en: "This link has expired or isn't right.", eg: "الرابط ده انتهى أو مش صحيح." });

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = findShare(readDB().shares, (await params).id);
  return s ? NextResponse.json(viewShare(s, await getDeviceId(), ctxOf(req))) : gone(req);
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, device = await getDeviceId();
  const { choice } = await req.json().catch(() => ({}));
  return update((db) => {
    const s = findShare(db.shares, id);
    if (!s) return gone(req);
    const error = vote(s, device, choice, ctxOf(req).lang);
    return error ? NextResponse.json({ error }, { status: 400 }) : NextResponse.json(viewShare(s, device, ctxOf(req)));
  });
}
