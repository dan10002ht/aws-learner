import { seed } from "./db.ts";

const db = seed();
const rows = db.prepare("SELECT * FROM plans WHERE id = ? ORDER BY tenant").all(7);
console.log("A / 7", JSON.stringify(rows));
db.close();
