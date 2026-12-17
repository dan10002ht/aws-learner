import { DatabaseSync } from "node:sqlite";
import { delivery } from "./src/delivery/api.ts";

const db = new DatabaseSync(":memory:");
const deliver = delivery(db);
const count = process.env.STAGE === "drift" ? 1 : 100;
for (let i = 0; i < count; i++) deliver("S" + i, 1);
const row = db.prepare("SELECT COUNT(*) AS orders FROM deliveries").get();
console.log("gói", count, "đơn", row?.orders);
db.close();
