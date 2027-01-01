// الكلام مع Claude: التعرف على القطعة من الصورة، واختيار 3 أطقم وشرحها
import Anthropic from "@anthropic-ai/sdk";
import type { Item, Category, Gender, Outfit } from "./types";
import type { Occasion } from "./occasions";
import { COLOR_FAMILIES, colorName } from "./colors";
import { countryName } from "./countries";
import type { Ctx } from "./i18n";
import { costUsd, modelFor } from "./cost";
import type { AiKind } from "./db";
import { WEIGHTS } from "./rating";
import type { Picker } from "./stylist";
import { endUse, startUse } from "./usage";
import { MAX_PIECES, type RawPiece } from "./scan";
import type { ImageType } from "./upload";

/** المفتاح من غير مسافات حواليه. لو اتلصق معاه كلام تاني بيتعامل كأنه مش موجود، ومن غير ما قيمته تتكتب في السجل. */
function apiKey(): string | undefined {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  if (key && !/^[\x21-\x7e]+$/.test(key)) { console.error("ANTHROPIC_API_KEY مش مفتاح سليم: لازم المفتاح لوحده من غير أي كلام أو مسافات"); return undefined; }
  return key || undefined;
}
export const aiEnabled = () => Boolean(apiKey() || process.env.ANTHROPIC_AUTH_TOKEN) && process.env.STYLIST_AI !== "off";

let client: Anthropic | null = null;
const getClient = () => (client ??= new Anthropic(apiKey() ? { apiKey: apiKey() } : {}));
/** أقصى وقت للطلب كله، ومعاه أي إعادة محاولة. بعده الأطقم بتطلع بالقواعد. */
const timeoutMs = () => Number(process.env.STYLIST_AI_TIMEOUT_MS) || 25_000;

/** مين طلب، ونموذج مختلف عن الإعدادات (للمقارنة بين النماذج بس). */
export interface Asker { uid: string; model?: string }

async function askJson<T>(kind: AiKind, { uid, model = modelFor(kind) }: Asker, content: Anthropic.Beta.BetaContentBlockParam[], schema: object, system: string, maxTokens = 4000): Promise<T> {
  const use = startUse(kind, uid, model), started = Date.now(), ms = () => Date.now() - started;
  const signal = AbortSignal.timeout(timeoutMs());
  let res: Anthropic.Beta.BetaMessage;
  try {
    res = await getClient().beta.messages.create({
      model,
      max_tokens: maxTokens,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system,
      output_config: { effort: "low", format: { type: "json_schema", schema } },
      messages: [{ role: "user", content }],
    } as Anthropic.Beta.MessageCreateParamsNonStreaming, { signal, maxRetries: 1 });
  } catch (e) {
    // الطلب اللي اترفض مبيتحسبش. واللي اتقطع في النص ممكن يكون اتحسب، فبنسيب المبلغ المحجوز
    const status = e instanceof Anthropic.APIError ? e.status : undefined;
    endUse(use, { ms: ms(), error: signal.aborted ? "timeout" : status ? `http ${status}` : "connection", ...(status && { costUsd: 0 }) });
    throw e;
  }
  const { input_tokens: inputTokens, output_tokens: outputTokens } = res.usage;
  const done = (error?: string) => endUse(use, { ms: ms(), ok: !error, ...(error && { error }), model: res.model, inputTokens, outputTokens, costUsd: costUsd(res.model, inputTokens, outputTokens) });
  // refusal وmax_tokens وschema_enforcement_failed: الرد مش كامل أو مش مطابق، فمبنستخدمهوش
  if (res.stop_reason !== "end_turn") { done(String(res.stop_reason)); throw new Error(`رد مش صالح: ${res.stop_reason}`); }
  try {
    const out = JSON.parse(res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("")) as T;
    done();
    return out;
  } catch (e) { done("bad json"); throw e; }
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
type Where = Pick<Ctx, "lang" | "country">;
const pieceRules = ({ lang, country }: Where) => `- category: top (shirt, t-shirt, blouse, sweater), bottom (trousers, jeans, skirt), dress (any one-piece garment: dress, abaya, jumpsuit, kaftan, men's thobe / dishdasha / kandura / jalabiya), outer (jacket, blazer, coat, cardigan, bisht), shoes, accessory (bag, belt, tie, watch, scarf, headscarf, shemagh, ghutra).
- name: ${lang === "en" ? 'short English description, 2-4 words, with the garment word last, e.g. "White classic shirt"' : lang === "eg" ? 'short description in everyday Egyptian Arabic, 2-4 words, with the garment word first, e.g. "جزمة كلاسيك سودا"' : 'short description in simple standard Arabic understood in every Arab country, 2-4 words, with the garment word first, e.g. "حذاء رسمي أسود"'}. For traditional clothing use the name people use in ${countryName(country, "en")}.
- color: the dominant color family. The values are Arabic: ${COLOR_FAMILIES.map((c) => `${c} = ${colorName(c, "en")}`).join(", ")}.
- formality: 1 very casual (sportswear), 2 casual, 3 smart casual, 4 formal, 5 very formal (suit, evening dress). A clean thobe, abaya or dress sandals worn with a thobe are 4.
- gender: who usually wears it in ${countryName(country, "en")}; unisex if unclear.`;

const classifySchema = {
  type: "object", additionalProperties: false,
  required: ["isClothing", "category", "name", "color", "formality", "gender"],
  properties: { isClothing: { type: "boolean" }, ...pieceProps },
};

export async function classifyImage(base64: string, mediaType: ImageType, w: Where, who: Asker): Promise<Classified> {
  return askJson<Classified>("classify", who, [
    { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
    { type: "text", text: "Classify the main clothing item in this photo." },
  ], classifySchema,
  `You classify one clothing item from a photo for an outfit app.
- isClothing: false if the photo has no clothing, shoe or accessory item.
${pieceRules(w)}`);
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
export async function scanImage(base64: string, mediaType: ImageType, width: number, height: number, w: Where, who: Asker): Promise<RawPiece[]> {
  const out = await askJson<{ pieces: RawPiece[] }>("scan", who, [
    { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
    { type: "text", text: `The photo is ${width}x${height} pixels. List every clothing item in it.` },
  ], scanSchema,
  `You list the separate clothing items in one photo (laid flat, or hanging in a closet) for an outfit app.
- One entry per item, at most ${MAX_PIECES}, clearest first. A pair of shoes is one entry. Never list the same item twice.
- Skip anything that is not clothing, shoes or an accessory, and any item too hidden to tell what it is. Return an empty list if there is none.
- x1, y1, x2, y2: the item's bounding box in absolute pixels of this image, origin at the top left, tight around the whole item.
${pieceRules(w)}`, 8000);
  return out.pieces;
}

interface Picked { picks: Array<{ index: number; reason: string }> }

// Claude يختار 3 من الأطقم المرشحة ويكتب سبب لكل واحد. ميقدرش يضيف قطع: بيختار أرقام بس.
export const pickOutfits = (who: Asker): Picker => async (candidates, byId, occ) => {
  const list = candidates.map((c, i) => `${i}: ${c.itemIds.map((id) => {
    const it = byId.get(id)!;
    return `${it.name} (${it.category}, ${colorName(it.color, "en")}, formality ${it.formality}${it.source === "shop" ? ", from a shop" : ""})`;
  }).join(" + ")} | score ${c.score}/100${c.rating ? ` (${Object.entries(WEIGHTS).filter(([k]) => k !== "variety").map(([k, max]) => `${k} ${c.rating![k as keyof typeof WEIGHTS]}/${max}`).join(", ")})` : ""}`).join("\n");
  const about = `Occasion: ${occ.title || occ.name}\nExpected formality: ${occ.minFormality} to ${occ.maxFormality} (1 sportswear, 5 suit or evening dress)${occ.darkOnly ? "\nDark, quiet colors are expected." : ""}`;
  const out = await askJson<Picked>("outfits", who, [{ type: "text", text: `${about}\nCandidate outfits:\n${list}` }], {
    type: "object", additionalProperties: false, required: ["picks"],
    properties: { picks: { type: "array", items: {
      type: "object", additionalProperties: false, required: ["index", "reason"],
      properties: { index: { type: "integer" }, reason: { type: "string" } },
    } } },
  }, `You are a friendly personal stylist for someone in ${countryName(occ.country, "en")}. Choose the 3 best outfits for the occasion from the numbered list, best first, and use only the given numbers.
- Each score comes from fixed rules about color, completeness, occasion, formality and taste (what this person liked and rejected before; half the points means unknown). Treat it as a strong hint: choose a lower score over a higher one only when you see a clear styling reason, such as fabrics, the cut implied by the name, or what people in that country wear to that occasion.
- When outfits are about equally good, prefer picks that differ from each other.
- For each, write one short reason in ${occ.lang === "en" ? "plain English" : occ.lang === "eg" ? "light, polite everyday Egyptian Arabic, the way you would talk to a colleague, with no slang, no jokes and no heavy formal words" : "easy standard Arabic that readers in any Arab country understand, with no dialect words"} (under 20 words) about why it suits the occasion. The reason must be true of the listed pieces. Never mention scores or numbers.
- Return exactly 3 picks when the list has 3 or more.`);
  const seen = new Set<number>();
  const result: Outfit[] = [];
  for (const p of out.picks) {
    if (!Number.isInteger(p.index) || p.index < 0 || p.index >= candidates.length || seen.has(p.index)) continue;
    seen.add(p.index);
    result.push({ ...candidates[p.index], reason: p.reason.trim() || candidates[p.index].reason });
    if (result.length === 3) break;
  }
  return result;
};
