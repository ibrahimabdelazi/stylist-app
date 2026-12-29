// الدول والعملات وعادات كل بلد. البلد بيحدد العملة والمحلات والمناسبات، واللغة اختيار منفصل.
import { siteLang, type Lang, type SiteLang } from "./i18n";

/** الدول العربية بالترتيب اللي بتظهر بيه في القايمة. */
export const ARAB = ["EG", "SA", "AE", "KW", "QA", "BH", "OM", "YE", "IQ", "JO", "PS", "LB", "SY", "SD", "LY", "TN", "DZ", "MA", "MR", "SO", "DJ", "KM"];
const ARAB_SET = new Set(ARAB);
export const isArab = (c: string) => ARAB_SET.has(c);

const EURO = "AD AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MC ME MT NL PT SI SK SM VA XK";
const USD = "US EC SV PR GU VI AS MP TC VG FM MH PW TL BQ ZW";
const XOF = "BJ BF CI GW ML NE SN TG", XAF = "CM CF TD CG GQ GA", XCD = "AG DM GD KN LC VC AI MS";
const REST = `EG:EGP SA:SAR AE:AED KW:KWD QA:QAR BH:BHD OM:OMR YE:YER IQ:IQD JO:JOD PS:ILS LB:USD SY:SYP SD:SDG LY:LYD TN:TND DZ:DZD MA:MAD MR:MRU SO:SOS DJ:DJF KM:KMF
GB:GBP CA:CAD AU:AUD NZ:NZD CH:CHF LI:CHF SE:SEK NO:NOK DK:DKK IS:ISK PL:PLN CZ:CZK HU:HUF RO:RON RS:RSD BA:BAM MK:MKD AL:ALL MD:MDL UA:UAH BY:BYN RU:RUB TR:TRY GE:GEL AM:AMD AZ:AZN
KZ:KZT UZ:UZS KG:KGS TJ:TJS TM:TMT MN:MNT CN:CNY HK:HKD MO:MOP TW:TWD JP:JPY KR:KRW IN:INR PK:PKR BD:BDT LK:LKR NP:NPR BT:BTN MV:MVR AF:AFN IR:IRR IL:ILS
ID:IDR MY:MYR SG:SGD TH:THB VN:VND PH:PHP MM:MMK KH:KHR LA:LAK BN:BND FJ:FJD PG:PGK SB:SBD VU:VUV WS:WST TO:TOP
NG:NGN GH:GHS KE:KES UG:UGX TZ:TZS RW:RWF BI:BIF ET:ETB ER:ERN ZA:ZAR NA:NAD BW:BWP LS:LSL SZ:SZL ZM:ZMW MW:MWK MZ:MZN AO:AOA CD:CDF MG:MGA MU:MUR SC:SCR GM:GMD GN:GNF SL:SLE LR:LRD CV:CVE ST:STN SS:SSP
MX:MXN BR:BRL AR:ARS CL:CLP CO:COP PE:PEN BO:BOB PY:PYG UY:UYU VE:VES GY:GYD SR:SRD CR:CRC GT:GTQ HN:HNL NI:NIO PA:PAB BZ:BZD DO:DOP CU:CUP HT:HTG JM:JMD TT:TTD BB:BBD BS:BSD BM:BMD KY:KYD AW:AWG`;

const CURRENCY = new Map<string, string>([
  ...[[EURO, "EUR"], [USD, "USD"], [XOF, "XOF"], [XAF, "XAF"], [XCD, "XCD"]].flatMap(([list, cur]) => list.split(" ").map((c) => [c, cur] as [string, string])),
  ...REST.split(/\s+/).map((x) => x.split(":") as [string, string]),
]);
export const COUNTRIES = [...CURRENCY.keys()];
export const isCountry = (c: unknown): c is string => typeof c === "string" && CURRENCY.has(c);
export const currencyOf = (country: string) => CURRENCY.get(country) ?? "USD";

const NAMES: Record<string, Record<SiteLang, string>> = { PS: { ar: "فلسطين", en: "Palestine" }, AE: { ar: "الإمارات", en: "United Arab Emirates" }, SA: { ar: "السعودية", en: "Saudi Arabia" } };
export const countryName = (c: string, lang: Lang) => NAMES[c]?.[siteLang(lang)] ?? new Intl.DisplayNames(siteLang(lang), { type: "region" }).of(c) ?? c;

/** باقي دول العالم مرتبة بالاسم. */
export const otherCountries = (lang: Lang) =>
  COUNTRIES.filter((c) => !isArab(c)).map((c) => ({ code: c, name: countryName(c, lang) })).sort((a, b) => a.name.localeCompare(b.name, siteLang(lang)));

// أسامي قصيرة، لأن العميل بيشوف عملة بلده بس
const SHORT_AR: Record<string, string> = {
  EGP: "جنيه", SDG: "جنيه", SAR: "ريال", QAR: "ريال", OMR: "ريال", YER: "ريال", AED: "درهم", MAD: "درهم", KWD: "دينار", BHD: "دينار", JOD: "دينار", IQD: "دينار", LYD: "دينار", TND: "دينار", DZD: "دينار",
  SYP: "ليرة", TRY: "ليرة", MRU: "أوقية", SOS: "شلن", DJF: "فرنك", KMF: "فرنك", ILS: "شيكل", USD: "دولار", EUR: "يورو", GBP: "جنيه إسترليني",
};
export function currencyLabel(currency: string, lang: Lang): string {
  if (lang === "en") return currency;
  return SHORT_AR[currency] ?? new Intl.DisplayNames("ar", { type: "currency" }).of(currency) ?? currency;
}

export function money(amount: number, currency: string, lang: Lang): string {
  const whole = Number.isInteger(amount) ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {};
  const o: Intl.NumberFormatOptions = { style: "currency", currency, ...whole };
  if (lang === "en") return new Intl.NumberFormat("en", o).format(amount);
  return `${new Intl.NumberFormat("en", { ...o, style: "decimal", currency: undefined, ...(whole.maximumFractionDigits === 0 ? {} : { maximumFractionDigits: 3 }) }).format(amount)} ${currencyLabel(currency, lang)}`;
}

// أسعار تقريبية للدولار، للمنتجات التجريبية بس. أسعار المحلات الحقيقية بيكتبها صاحب المحل بعملته ومش بتتحول.
const SAMPLE_RATE: Record<string, number> = {
  EGP: 50, SAR: 3.75, AED: 3.67, QAR: 3.64, KWD: 0.31, BHD: 0.38, OMR: 0.38, JOD: 0.71, IQD: 1300, LYD: 5, TND: 3, DZD: 130, MAD: 9, MRU: 40, ILS: 3.5, USD: 1, EUR: 0.9, GBP: 0.78, CAD: 1.4, AUD: 1.5, INR: 88, PKR: 280, TRY: 42, MYR: 4.2, IDR: 16500, NGN: 1500, ZAR: 18,
};
export function samplePrice(egp: number, currency: string): { price: number; currency: string } {
  if (currency === "EGP") return { price: egp, currency };
  const rate = SAMPLE_RATE[currency], v = (egp / 50) * (rate ?? 1), step = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1);
  return { price: Math.max(1, Math.round(v / step) * step), currency: rate ? currency : "USD" };
}

/** أرقام مكتوبة بالعربي (١٢٠) أو بفواصل آلاف. */
export function parseNumber(v: unknown): number {
  const s = String(v ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0)).replace("٫", ".").replace(/[,٬](?=\d{3}(?:\D|$))/g, "");
  return s ? Number(s) : NaN;
}

// بلاد الثوب لبس يومي أو رسمي فيها، فبيظهر في القطع الأساسية والأمثلة
const GULF = new Set(["SA", "AE", "KW", "QA", "BH", "OM", "YE", "IQ"]);
export const isGulf = (c: string) => GULF.has(c);
export const wearsRobe = (c: string) => isGulf(c) || c === "SD" || c === "MR" || c === "MA";

const SAT_SUN = new Set(["AE", "LB", "TN", "MA", "MR", "KM"]);
/** يوم الإجازة الأساسي: الجمعة والسبت في أغلب الدول العربية، والسبت والأحد في الباقي. */
export const fridayWeekend = (c: string) => isArab(c) && !SAT_SUN.has(c);

const ZONES: Record<string, string> = {
  "Africa/Cairo": "EG", "Asia/Riyadh": "SA", "Asia/Dubai": "AE", "Asia/Kuwait": "KW", "Asia/Qatar": "QA", "Asia/Bahrain": "BH", "Asia/Muscat": "OM", "Asia/Aden": "YE", "Asia/Baghdad": "IQ", "Asia/Amman": "JO",
  "Asia/Gaza": "PS", "Asia/Hebron": "PS", "Asia/Beirut": "LB", "Asia/Damascus": "SY", "Africa/Khartoum": "SD", "Africa/Tripoli": "LY", "Africa/Tunis": "TN", "Africa/Algiers": "DZ", "Africa/Casablanca": "MA", "Africa/El_Aaiun": "MA",
  "Africa/Nouakchott": "MR", "Africa/Mogadishu": "SO", "Africa/Djibouti": "DJ", "Indian/Comoro": "KM",
  "Europe/London": "GB", "Europe/Dublin": "IE", "Europe/Paris": "FR", "Europe/Berlin": "DE", "Europe/Madrid": "ES", "Europe/Rome": "IT", "Europe/Amsterdam": "NL", "Europe/Brussels": "BE", "Europe/Stockholm": "SE", "Europe/Oslo": "NO",
  "Europe/Copenhagen": "DK", "Europe/Vienna": "AT", "Europe/Zurich": "CH", "Europe/Athens": "GR", "Europe/Istanbul": "TR", "America/Toronto": "CA", "America/Vancouver": "CA", "America/Edmonton": "CA", "America/New_York": "US",
  "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US", "America/Phoenix": "US", "Australia/Sydney": "AU", "Australia/Melbourne": "AU", "Australia/Brisbane": "AU", "Australia/Perth": "AU", "Pacific/Auckland": "NZ",
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Karachi": "PK", "Asia/Dhaka": "BD", "Asia/Kuala_Lumpur": "MY", "Asia/Singapore": "SG", "Asia/Jakarta": "ID", "Asia/Manila": "PH", "Africa/Lagos": "NG", "Africa/Johannesburg": "ZA", "Africa/Nairobi": "KE",
};
/** تخمين البلد من توقيت الجهاز ولغته. العميل بيأكده أو يغيره. */
export function guessCountry(tz: string, languages: readonly string[], lang: Lang): string {
  if (ZONES[tz]) return ZONES[tz];
  const region = languages.map((l) => /-([A-Z]{2})$/.exec(l)?.[1]).find(isCountry);
  return region ?? (lang === "en" ? "US" : "EG");
}
