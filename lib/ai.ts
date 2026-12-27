// الكلام مع Claude: التعرف على القطعة من الصورة، واختيار 3 أطقم وشرحها
import Anthropic from "@anthropic-ai/sdk";
import type { Item, Category, Gender, Outfit } from "./types";
import type { Occasion } from "./occasions";
import { COLOR_FAMILIES } from "./colors";
import { MODEL, costUsd } from "./cost";
import { update, type UsageLog } from "./db";
import { MAX_PIECES, type RawPiece } from "./scan";
import type { ImageType } from "./upload";

export const aiEnabled = () =>
  Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) && process.env.STYLIST_AI !== "off";

let client: Anthropic | null = null;
const getClient = () => (client ??= new Anthropic());

async function askJson<T>(kind: UsageLog["kind"], content: Anthropic.Beta.BetaContentBlockParam[], schema: object, system: string, maxTokens = 2000): Promise<T> {
  const started = Date.now();
  const res = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    output_config: { effort: "low", format: { type: "json_schema", schema } },
    messages: [{ role: "user", content }],
  } as Anthropic.Beta.MessageCreateParamsNonStreaming);
  const usage = res.usage;
  update((db) => db.usage.push({
    at: new Date().toISOString(), kind, ms: Date.now() - started,
    inputTokens: usage.input_tokens, outputTokens: usage.output_tokens,
    costUsd: costUsd(res.model, usage.input_tokens, usage.output_tokens),
  }));
  if (res.stop_reason === "refusal") throw new Error("النموذج رفض الطلب");
  if (res.stop_reason === "max_tokens") throw new Error("الرد اتقطع");
  const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  return JSON.parse(text) as T;
}

const CATEGORIES: Category[] = ["top", "bottom", "dress", "outer", "shoes", "accessory"];
const GENDERS: Gender[] = ["men", "women", "unisex"];

export interface Classified { category: Category; name: string; color: string; formality: number; gender: Gender; isClothing: boolean }

const pieceProps = {
  category: { type: "string", enum: CATEGORIES },
  name: { type: "string" },
  color: { type: "string", enum: [...COLOR_FAMILIES] },
  formality: { type: "integer", enum: [1, 2, 3, 4, 5] },
  gender: { type: "string", enum: GENDERS },
};

// نفس تعريف الخانات للقطعة الواحدة وللصورة اللي فيها كذا قطعة
const PIECE_RULES = `- category: top (shirt, t-shirt, blouse, sweater), bottom (trousers, jeans, skirt), dress (dress, abaya, jumpsuit), outer (jacket, blazer, coat, cardigan), shoes, accessory (bag, belt, tie, watch, scarf).
- name: short Egyptian Arabic description, 2-4 words, e.g. "قميص أبيض كلاسيك".
- color: the dominant color family.
- formality: 1 very casual (sportswear), 2 casual, 3 smart casual, 4 formal, 5 very formal (suit, evening dress).
- gender: who usually wears it in Egypt; unisex if unclear.`;

const classifySchema = {
  type: "object", additionalProperties: false,
  required: ["isClothing", "category", "name", "color", "formality", "gender"],
  properties: { isClothing: { type: "boolean" }, ...pieceProps },
};

export async function classifyImage(base64: string, mediaType: ImageType): Promise<Classified> {
  return askJson<Classified>("classify", [
    { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
    { type: "text", text: "صنّف قطعة اللبس الأساسية اللي في الصورة." },
  ], classifySchema,
  `You classify one clothing item from a photo for an Arabic (Egyptian) outfit app.
- isClothing: false if the photo has no clothing, shoe or accessory item.
${PIECE_RULES}`);
}

const COORD = { type: "integer" };
const scanSchema = {
  type: "object", additionalProperties: false, required: ["pieces"],
  properties: { pieces: { type: "array", items: {
    type: "object", additionalProperties: false,
    required: ["category", "name", "color", "formality", "gender", "x1", "y1", "x2", "y2"],
    properties: { ...pieceProps, x1: COORD, y1: COORD, x2: COORD, y2: COORD },
  } } },
};

/** كل قطع اللبس في صورة واحدة ومكانها بالبكسل. الصورة لازم تكون بنفس المقاس المبعوت. */
export async function scanImage(base64: string, mediaType: ImageType, width: number, height: number): Promise<RawPiece[]> {
  const out = await askJson<{ pieces: RawPiece[] }>("scan", [
    { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
    { type: "text", text: `الصورة مقاسها ${width}x${height} بكسل. طلّع كل قطع اللبس اللي فيها.` },
  ], scanSchema,
  `You list the separate clothing items in one photo (laid flat, or hanging in a closet) for an Arabic (Egyptian) outfit app.
- One entry per item, at most ${MAX_PIECES}, clearest first. A pair of shoes is one entry. Never list the same item twice.
- Skip anything that is not clothing, shoes or an accessory, and any item too hidden to tell what it is. Return an empty list if there is none.
- x1, y1, x2, y2: the item's bounding box in absolute pixels of this image, origin at the top left, tight around the whole item.
${PIECE_RULES}`, 8000);
  return out.pieces;
}

interface Pick { picks: Array<{ index: number; reason: string }> }

// Claude يختار 3 من الأطقم المرشحة ويكتب سبب لكل واحد. ميقدرش يضيف قطع: بيختار أرقام بس.
export async function pickOutfits(candidates: Outfit[], byId: Map<string, Item>, occ: Occasion): Promise<Outfit[]> {
  const list = candidates.map((c, i) => `${i}: ${c.itemIds.map((id) => {
    const it = byId.get(id)!;
    return `${it.name} (${it.color}${it.source === "shop" ? "، من محل" : ""})`;
  }).join(" + ")}`).join("\n");
  const out = await askJson<Pick>("outfits", [{ type: "text", text: `المناسبة: ${occ.name}\nالأطقم المرشحة:\n${list}` }], {
    type: "object", additionalProperties: false, required: ["picks"],
    properties: { picks: { type: "array", items: {
      type: "object", additionalProperties: false, required: ["index", "reason"],
      properties: { index: { type: "integer" }, reason: { type: "string" } },
    } } },
  }, `You are a friendly Egyptian personal stylist. Choose the 3 best and most different outfits for the occasion from the numbered list. Use only the given numbers. For each, write one short reason in Egyptian Arabic (under 20 words) about why it suits the occasion. Return exactly 3 picks when the list has 3 or more.`);
  const seen = new Set<number>();
  const result: Outfit[] = [];
  for (const p of out.picks) {
    if (!Number.isInteger(p.index) || p.index < 0 || p.index >= candidates.length || seen.has(p.index)) continue;
    seen.add(p.index);
    result.push({ ...candidates[p.index], reason: p.reason.trim() || candidates[p.index].reason });
    if (result.length === 3) break;
  }
  return result;
}
