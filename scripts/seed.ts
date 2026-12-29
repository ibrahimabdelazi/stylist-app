// يملا data/ بالدولاب والمحل التجريبيين. شغّله: npm run seed
import fs from "node:fs";
import path from "node:path";
import { rawSampleItems, sampleShop, DEMO_USER } from "../lib/sample";

const dataDir = process.env.DATA_DIR || path.join(process.cwd(), "data");
fs.mkdirSync(dataDir, { recursive: true });
const items = rawSampleItems();
const dbFile = path.join(dataDir, "db.json");
const db = fs.existsSync(dbFile) ? JSON.parse(fs.readFileSync(dbFile, "utf8")) : { items: [], shops: [], profiles: [], usage: [] };
db.items = [...db.items.filter((i: { id: string }) => !items.some((s) => s.id === i.id)), ...items];
db.shops = [...db.shops.filter((s: { id: string }) => s.id !== sampleShop().id), sampleShop()];
if (!db.profiles.some((p: { id: string }) => p.id === DEMO_USER)) db.profiles.push({ id: DEMO_USER, gender: "men", createdAt: new Date().toISOString() });
fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
console.log(`seeded ${items.length} items into ${dbFile}`);
