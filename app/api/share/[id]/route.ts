import { NextResponse } from "next/server";
import { readDB, update } from "@/lib/db";
import { getDeviceId } from "@/lib/session";
import { findShare, viewShare, vote } from "@/lib/share";

const gone = () => NextResponse.json({ error: "اللينك ده انتهى أو مش صح." }, { status: 404 });

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = findShare(readDB().shares, (await params).id);
  return s ? NextResponse.json(viewShare(s, await getDeviceId())) : gone();
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, device = await getDeviceId();
  const { choice } = await req.json().catch(() => ({}));
  return update((db) => {
    const s = findShare(db.shares, id);
    if (!s) return gone();
    const error = vote(s, device, choice);
    return error ? NextResponse.json({ error }, { status: 400 }) : NextResponse.json(viewShare(s, device));
  });
}
