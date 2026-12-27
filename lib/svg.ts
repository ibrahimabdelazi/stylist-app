// صور بسيطة للقطع التجريبية (بدل الصور الحقيقية لحد ما توصل)
import type { Category } from "./types";
import { COLOR_HEX } from "./colors";

const SHAPES: Record<Category, string> = {
  top: "M60 40 L90 30 Q100 45 110 30 L140 40 L165 75 L145 88 L135 75 L135 165 L65 165 L65 75 L55 88 L35 75 Z",
  bottom: "M65 30 L135 30 L140 170 L108 170 L100 80 L92 170 L60 170 Z",
  dress: "M80 30 L120 30 L118 70 L150 170 L50 170 L82 70 Z",
  outer: "M55 35 L85 28 L100 70 L115 28 L145 35 L170 80 L150 92 L142 80 L142 170 L58 170 L58 80 L50 92 L30 80 Z",
  shoes: "M30 120 L95 120 Q115 120 125 135 L170 140 Q180 150 170 160 L30 160 Z",
  accessory: "M100 50 m-40 0 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0",
};

export const garmentShape = (category: Category, fill: string) => `<path d="${SHAPES[category]}" fill="${fill}" stroke="#333" stroke-width="2"/>`;

export function garmentSvg(category: Category, color: string, label: string): string {
  const fill = COLOR_HEX[color] ?? "#999";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#f4efe9"/>${garmentShape(category, fill)}<text x="100" y="192" font-size="13" text-anchor="middle" font-family="sans-serif" fill="#333">${label}</text></svg>`;
}
