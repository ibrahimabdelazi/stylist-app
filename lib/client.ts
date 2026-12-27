// طلبات المتصفح. أي مشكلة في الاتصال بترجع كرسالة بدل ما الصفحة تقف.
const OFFLINE = { error: "حصلت مشكلة في الاتصال. جرّب تاني." };

type Json = any;
export const getJson = (url: string): Promise<Json> => fetch(url).then((r) => r.json()).catch(() => OFFLINE);
export const sendJson = (url: string, body: object, method = "POST"): Promise<Json> =>
  fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json()).catch(() => OFFLINE);
