import { DatabaseSync } from "node:sqlite";

export type Plan = {
  status: "active" | "paused" | "past_due" | "cancelled";
  locked: boolean;
  charging: boolean;
  shipping: boolean;
  cycles: ("scheduled" | "failed" | "paid" | "skipped" | "cancelled")[];
};

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE plans (id INTEGER PRIMARY KEY, data TEXT NOT NULL)");

export function read(): Plan {
  return JSON.parse(db.prepare("SELECT data FROM plans WHERE id=1").get()!.data as string);
}

export function save(plan: Plan) {
  db.prepare("INSERT OR REPLACE INTO plans VALUES (1, ?)").run(JSON.stringify(plan));
}
