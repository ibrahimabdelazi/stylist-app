// تكلفة الذكاء الاصطناعي من سجل الموقع، بالجنيه:
//   npm run ai:cost                 الإجمالي وأعلى 20 عميل
//   npm run ai:cost -- user_abc123  عميل واحد
import { toEgp } from "../lib/cost";
import { readDB } from "../lib/db";
import { costOfUser } from "../lib/usage";

const db = readDB(), uid = process.argv[2], egp = (usd: number) => `${toEgp(usd).toFixed(2)} جنيه`;
if (uid) console.log(`${uid}: ${egp(costOfUser(db, uid))} في ${db.usage.filter((u) => u.uid === uid).length} عملية`);
else {
  const failed = db.usage.filter((u) => u.ok === false).length, users = [...new Set(db.usage.flatMap((u) => u.uid ?? []))];
  console.log(`آخر 90 يوم: ${db.usage.length} عملية، ${failed} فشلت، ${egp(db.usage.reduce((s, u) => s + u.costUsd, 0))}`);
  console.table(users.map((u) => ({ user: u, count: db.usage.filter((x) => x.uid === u).length, egp: +toEgp(costOfUser(db, u)).toFixed(2) })).sort((a, b) => b.egp - a.egp).slice(0, 20));
}
