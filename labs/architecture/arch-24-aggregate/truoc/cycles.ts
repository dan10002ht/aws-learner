import type { DatabaseSync } from "node:sqlite";

type Cycle = { number: number; status: string };

export const loadCycles = (db: DatabaseSync, id: string) =>
  db.prepare("SELECT number, status FROM cycles WHERE subscription_id = ? ORDER BY number").all(id) as Cycle[];

// Luật: không bỏ quá 2 kỳ liền nhau.
export function canSkip(cycles: Cycle[], number: number): boolean {
  const skipped = (n: number) => cycles.find((c) => c.number === n)?.status === "skipped";
  let run = 1;
  for (let n = number - 1; skipped(n); n--) run++;
  for (let n = number + 1; skipped(n); n++) run++;
  return run <= 2;
}

export const markSkipped = (db: DatabaseSync, id: string, number: number) =>
  db.prepare("UPDATE cycles SET status = 'skipped' WHERE subscription_id = ? AND number = ?").run(id, number);
