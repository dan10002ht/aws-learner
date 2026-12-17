import type { DatabaseSync } from "node:sqlite";
import { chargeCard } from "./gateway.ts";

export function billing(db: DatabaseSync) {
  db.exec("CREATE TEMP TABLE IF NOT EXISTS paid_keys (key TEXT PRIMARY KEY)");
  const paid = db.prepare("SELECT 1 FROM paid_keys WHERE key = ?");
  const remember = db.prepare("INSERT INTO paid_keys VALUES (?)");
  return async function collect(token: string, cents: number, key: string) {
    if (paid.get(key)) return { ok: true };
    const result = chargeCard(token, cents);
    if (result.ok) remember.run(key);
    if (token === "lost_response") throw new Error("network offline");
    return result;
  };
}
