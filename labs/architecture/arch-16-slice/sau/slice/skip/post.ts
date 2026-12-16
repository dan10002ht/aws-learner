import type { DatabaseSync } from "node:sqlite";

type Cycle = { number: number; status: string };

export function post(db: DatabaseSync, id: string, number: number, body: { reason?: unknown }) {
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (!reason) return "invalid";
  const sub = db.prepare("SELECT status FROM subscriptions WHERE id = ?").get(id);
  if (sub?.status !== "active") return "inactive";
  const cycles = db.prepare("SELECT number, status FROM cycles WHERE subscription_id = ?").all(id) as Cycle[];
  if (cycles.find(c => c.number === number)?.status !== "scheduled") return "unavailable";
  const skipped = new Set(cycles.filter(c => c.status === "skipped").map(c => c.number));
  let consecutive = 1;
  for (let n = number - 1; skipped.has(n); n--) consecutive++;
  for (let n = number + 1; skipped.has(n); n++) consecutive++;
  if (consecutive > 2) return "limit";
  db.prepare("UPDATE cycles SET status = 'skipped', reason = ? WHERE subscription_id = ? AND number = ?")
    .run(reason, id, number);
  return "ok";
}
