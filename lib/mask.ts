// حساب شكل القطعة من خرج نموذج شيل الخلفية، والحكم: القص ده نضيف ولا نسيب الصورة الأصلية؟
export interface Box { x: number; y: number; w: number; h: number }
export interface Cut { ok: boolean; alpha: Uint8ClampedArray; box: Box }

const MIN_AREA = 0.02, MAX_AREA = 0.95; // نسبة القطعة من الصورة
const MAX_FUZZY = 0.35; // نسبة النقط اللي النموذج مش متأكد منها
const KEEP = 0.08; // أي حتة أصغر من كده بالنسبة لأكبر حتة تبقى بقعة من الخلفية
const MAX_DROPPED = 0.15; // لو البقع كتير يبقى النموذج متلخبط

/** prob: احتمال إن كل نقطة من القطعة، من 0 لـ 1، بمقاس w×h. */
export function readMask(prob: Float32Array, w: number, h: number): Cut {
  const n = w * h, label = new Int32Array(n), sizes = [0], stack: number[] = [];
  let fuzzy = 0, area = 0;
  for (let i = 0; i < n; i++) if (prob[i] > 0.1 && prob[i] < 0.9) fuzzy++;
  for (let s = 0; s < n; s++) {
    if (label[s] || prob[s] <= 0.5) continue;
    const id = sizes.length; let size = 0;
    label[s] = id; stack.push(s);
    while (stack.length) {
      const i = stack.pop()!, x = i % w; size++;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
        if (j >= 0 && j < n && !label[j] && prob[j] > 0.5) { label[j] = id; stack.push(j); }
    }
    sizes.push(size); area += size;
  }
  const biggest = sizes.reduce((a, b) => Math.max(a, b), 0);
  const keep = sizes.map((s) => s > 0 && s >= biggest * KEEP);
  const kept = sizes.reduce((sum, s, i) => sum + (keep[i] ? s : 0), 0);

  const alpha = new Uint8ClampedArray(n);
  let x1 = w, y1 = h, x2 = -1, y2 = -1;
  for (let i = 0; i < n; i++) {
    const x = i % w, y = (i - x) / w;
    // حافة ناعمة: نقطة ضعيفة تتحسب بس لو لازقة في حتة محتفظين بيها
    const near = keep[label[i]] || (x > 0 && keep[label[i - 1]]) || (x < w - 1 && keep[label[i + 1]]) || (y > 0 && keep[label[i - w]]) || (y < h - 1 && keep[label[i + w]]);
    if (!near) continue;
    const t = Math.min(1, Math.max(0, (prob[i] - 0.3) / 0.45));
    alpha[i] = 255 * t * t * (3 - 2 * t);
    if (alpha[i] > 100) { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
  }
  const ok = area > 0 && area / n >= MIN_AREA && area / n <= MAX_AREA && fuzzy / area <= MAX_FUZZY && (area - kept) / area <= MAX_DROPPED;
  return { ok, alpha, box: x2 < 0 ? { x: 0, y: 0, w, h } : { x: x1, y: y1, w: x2 - x1 + 1, h: y2 - y1 + 1 } };
}
