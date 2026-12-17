import type { DatabaseSync } from "node:sqlite";
import { setTimeout as wait } from "node:timers/promises";

export type Order = { subscription_id: string; cycle_number: number; status: string };
export const key = (row: Order) => row.subscription_id + ":" + row.cycle_number;
const url = () => "http://127.0.0.1:" + Number(process.env.DELIVERY_PORT ?? 4101) + "/orders";

export async function remoteOrders(): Promise<Order[]> {
  const response = await fetch(url(), { signal: AbortSignal.timeout(2000), redirect: "error" });
  if (!response.ok) throw Error("delivery unavailable");
  return await response.json() as Order[];
}

export async function send(row: Order) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch(url(), {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(200),
      headers: { "content-type": "application/json", "idempotency-key": key(row) },
      body: JSON.stringify(row),
    }).catch(() => undefined);
    if (response?.status === 204) return;
    if (response && response.status < 500) break;
    if (!attempt) await wait(20);
  }
  throw Error("delivery failed");
}

export function phase(db: DatabaseSync) {
  const row = db.prepare("SELECT mode FROM migration").get();
  if (row) return String(row.mode);
  return db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='deliveries'").get() ? "old" : "new";
}

export function delivery(db: DatabaseSync) {
  db.exec("CREATE TABLE IF NOT EXISTS migration (id INTEGER PRIMARY KEY CHECK(id=1), mode TEXT NOT NULL)");
  return async function deliver(id: string, number: number) {
    const mode = phase(db);
    if (mode !== "new") {
      db.prepare("INSERT INTO deliveries (subscription_id, cycle_number, status) VALUES (?, ?, 'preparing')")
        .run(id, number);
    }
    if (mode !== "old") await send({ subscription_id: id, cycle_number: number, status: "preparing" });
  };
}
