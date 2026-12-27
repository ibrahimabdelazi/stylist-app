// طلبات المتصفح: كل طلب معاه اللغة والبلد والتوقيت، وأي مشكلة في الاتصال بترجع كرسالة بدل ما الصفحة تقف.
import { guessCountry, isCountry } from "./countries";
import { tr, type Lang } from "./i18n";

const KEY = "country", CHANGED = "stylisti:country";
const pageLang = (): Lang => (document.documentElement.lang === "en" ? "en" : "ar");
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
let picked: string | null = null; // للمتصفحات اللي قافلة localStorage

/** بلد العميل: اللي اختاره، أو تخمين من توقيت الجهاز. */
export function getCountry(): string {
  if (!picked) try { picked = localStorage.getItem(KEY); } catch {}
  return isCountry(picked) ? picked : guessCountry(zone(), navigator.languages ?? [], pageLang());
}
export function setCountry(code: string) {
  picked = code;
  try { localStorage.setItem(KEY, code); } catch {}
  dispatchEvent(new Event(CHANGED));
}
export const onCountry = (f: () => void) => { addEventListener(CHANGED, f); return () => removeEventListener(CHANGED, f); };

type Json = any;
export function api(url: string, init: RequestInit = {}): Promise<Json> {
  const headers = { ...(init.headers as Record<string, string>), "x-lang": pageLang(), "x-country": getCountry(), "x-tz": zone() ?? "" };
  return fetch(url, { ...init, headers }).then((r) => r.json()).catch(() => ({ error: tr(pageLang())("حدثت مشكلة في الاتصال. حاول مرة أخرى.", "Something went wrong with the connection. Try again.") }));
}
export const getJson = (url: string): Promise<Json> => api(url);
export const sendJson = (url: string, body: object, method = "POST"): Promise<Json> =>
  api(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
