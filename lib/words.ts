// طريقة الكلام العربي: مصري (eg) أو عربي سهل (ar). بتتخمن من توقيت الجهاز أول مرة، وبعدها اختيار العميل بس، ومالهاش علاقة بالبلد.
export const WORDS_KEY = "words";
export type Words = "ar" | "eg";
const cookie = (w: string) => `${WORDS_KEY}=${w};path=/;max-age=31536000;samesite=lax`;

/** localStorage مع الكوكي، لأن Safari بيمسح كوكيز المتصفح بعد أسبوع. */
export function saveWords(w: Words) {
  try { localStorage.setItem(WORDS_KEY, w); } catch {}
  document.cookie = cookie(w);
}

/** بيشتغل في أول الصفحة العربي قبل ما تظهر. لو مفيش كوكي: اختيار العميل، أو بلده اللي حددها قبل كده، أو توقيت الجهاز. */
export const WORDS_SCRIPT = `(function(){try{
if(/(^|; )${WORDS_KEY}=/.test(document.cookie))return;
var w,c;try{w=localStorage.getItem("${WORDS_KEY}");c=localStorage.getItem("country")}catch(e){}
if(w!=="eg"&&w!=="ar")w=(c?c==="EG":Intl.DateTimeFormat().resolvedOptions().timeZone==="Africa/Cairo")?"eg":"ar";
document.cookie="${cookie('"+w+"')}";
if(w==="eg"&&/(^|; )${WORDS_KEY}=eg/.test(document.cookie))location.reload()
}catch(e){}})()`;
