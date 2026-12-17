export function counts(db: DatabaseSync, ids: string[]) {
  return db.prepare(`
    SELECT subscription_id AS id, COUNT(*) AS n FROM deliveries
    WHERE subscription_id IN (SELECT value FROM json_each(?))
    GROUP BY subscription_id
  `).all(JSON.stringify(ids)) as { id: string, n: number }[];
}
