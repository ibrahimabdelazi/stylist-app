// شيل خلفية الصورة على الموبايل نفسه: الصورة مبتتبعتش لأي خدمة، ومن غير تكلفة.
// النموذج ومشغّله بينزلوا أول مرة بس، لما المستخدم يضيف صورة.
import type { InferenceSession } from "onnxruntime-web/wasm";
import { readMask } from "./mask";

const MODEL_URL = "/models/u2netp-309c8469.onnx";
const EDGE = 320; // مقاس دخل النموذج
const MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225];

let loading: Promise<{ ort: typeof import("onnxruntime-web/wasm"); session: InferenceSession }> | null = null;
function load() {
  loading ??= (async () => {
    const ort = await import("onnxruntime-web/wasm");
    ort.env.wasm.numThreads = 1; // أكتر من واحد محتاج إعدادات خاصة على السيرفر
    return { ort, session: await ort.InferenceSession.create(MODEL_URL) };
  })().catch((e) => { loading = null; throw e; });
  return loading;
}

const canvas = (w: number, h: number) => Object.assign(document.createElement("canvas"), { width: w, height: h });
const toBlob = (c: HTMLCanvasElement, type: string) => new Promise<Blob | null>((ok) => c.toBlob(ok, type, 0.88));

/** صورة القطعة لوحدها من غير خلفية، أو null لو القص مش نضيف أو الموبايل مقدرش. وقتها بنفضل على الصورة الأصلية. */
export async function removeBackground(src: HTMLCanvasElement, maxEdge = 800): Promise<Blob | null> {
  try {
    const { ort, session } = await load();
    const k = EDGE / Math.max(src.width, src.height), w = Math.max(1, Math.round(src.width * k)), h = Math.max(1, Math.round(src.height * k));
    const left = (EDGE - w) >> 1, top = (EDGE - h) >> 1;
    const small = canvas(w, h), sg = small.getContext("2d", { willReadFrequently: true })!;
    sg.imageSmoothingQuality = "high";
    sg.drawImage(src, 0, 0, w, h);
    const px = sg.getImageData(0, 0, w, h).data, input = new Float32Array(3 * EDGE * EDGE);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++)
      input[c * EDGE * EDGE + (y + top) * EDGE + x + left] = (px[(y * w + x) * 4 + c] / 255 - MEAN[c]) / STD[c];

    const res = await session.run({ [session.inputNames[0]]: new ort.Tensor("float32", input, [1, 3, EDGE, EDGE]) });
    const out = res[session.outputNames[0]].data as Float32Array, prob = new Float32Array(w * h);
    let lo = Infinity, hi = -Infinity;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = out[(y + top) * EDGE + x + left];
      prob[y * w + x] = v; lo = Math.min(lo, v); hi = Math.max(hi, v);
    }
    if (hi < 0.5) return null; // مفيش حاجة واضحة في الصورة
    for (let i = 0; i < prob.length; i++) prob[i] = (prob[i] - lo) / (hi - lo);

    const { ok, alpha, box } = readMask(prob, w, h);
    if (!ok) return null;

    const mask = sg.createImageData(w, h);
    for (let i = 0; i < alpha.length; i++) mask.data[i * 4 + 3] = alpha[i];
    sg.putImageData(mask, 0, 0);
    const bw = box.w / k, bh = box.h / k, s = Math.min(1, maxEdge / Math.max(bw, bh));
    const piece = canvas(Math.max(1, Math.round(bw * s)), Math.max(1, Math.round(bh * s))), g = piece.getContext("2d")!;
    g.imageSmoothingQuality = "high";
    g.drawImage(src, box.x / k, box.y / k, bw, bh, 0, 0, piece.width, piece.height);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(small, box.x, box.y, box.w, box.h, 0, 0, piece.width, piece.height);
    // سفاري بيرجّع PNG لو مش بيعرف يكتب WebP، والاتنين بيحفظوا الشفافية
    return await toBlob(piece, "image/webp");
  } catch (e) {
    console.warn("شيل الخلفية مشتغلش، هنكمّل بالصورة الأصلية", e);
    return null;
  }
}

/** الصور الأصلية بتتحفظ دايمًا JPEG، فأي نوع تاني يبقى قطعة من غير خلفية. */
export const isCutout = (image: string) => !/\.jpe?g$/i.test(image);
