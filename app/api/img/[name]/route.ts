import { imageResponse } from "@/lib/images";

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  return imageResponse((await params).name);
}
