import type { DatabaseSync } from "node:sqlite";

type Cycle = { number: number; status: string };

export function preview(db: DatabaseSync, id: string, number: number) {
  const sub = db.prepare("SELECT status FROM subscriptions WHERE id = ?").get(id);
  if (sub?.status !== "active") return "inactive";
  const cycles = db.prepare("SELECT number, status FROM cycles WHERE subscription_id = ?").all(id) as Cycle[];
  if (cycles.find(c => c.number === number)?.status !== "scheduled") return "unavailable";
  const skipped = new Set(cycles.filter(c => c.status === "skipped").map(c => c.number));
  let consecutive = 1;
  for (let n = number - 1; skipped.has(n); n--) consecutive++;
  for (let n = number + 1; skipped.has(n); n++) consecutive++;
  if (consecutive > 2) return "limit";
  return "ok";
}
