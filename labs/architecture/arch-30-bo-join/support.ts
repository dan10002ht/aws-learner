import type { DatabaseSync } from "node:sqlite";
type Counts = (ids: string[]) => { id: string, n: number }[];

export function compose(db: DatabaseSync, counts: Counts, individual: boolean) {
  const ids = db.prepare("SELECT id FROM subscriptions ORDER BY id").all().map(row => String(row.id));
  let calls = 0;
  function fetchCounts(batch: string[]) {
    calls++;
    return counts(batch);
  }
  const rows = individual ? ids.flatMap(id => fetchCounts([id])) : fetchCounts(ids);
  const byId = new Map(rows.map(row => [row.id, row.n]));
  return { calls, rows: ids.map(id => ({ id, n: byId.get(id) ?? 0 })) };
}

export function project(db: DatabaseSync, event: { order: number, id: string }) {
  db.prepare("INSERT OR IGNORE INTO order_copy (order_id, sub_id) VALUES (?, ?)").run(event.order, event.id);
}

export function view(db: DatabaseSync) {
  return db.prepare(`
    SELECT s.id, COUNT(c.order_id) AS n
    FROM subscriptions s LEFT JOIN order_copy c ON c.sub_id = s.id
    GROUP BY s.id ORDER BY s.id
  `).all();
}
