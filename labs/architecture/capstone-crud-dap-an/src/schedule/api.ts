import type { DatabaseSync } from "node:sqlite";

type Visit = { id: number; customer: string; plate: string; mechanic: string; slot: number };

export function schedule(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE visits(id INTEGER PRIMARY KEY, customer TEXT, plate TEXT, mechanic TEXT, slot INTEGER, active INTEGER);
    CREATE UNIQUE INDEX busy ON visits(mechanic, slot) WHERE active = 1;
  `);
  return {
    book(customer: string, plate: string, mechanic: string, slot: number) {
      const row = db.prepare(`
        INSERT INTO visits VALUES (NULL, ?, ?, ?, ?, 1)
        ON CONFLICT(mechanic, slot) WHERE active = 1 DO NOTHING
      `).run(customer, plate, mechanic, slot);
      return row.changes ? row.lastInsertRowid : null;
    },
    active() {
      return db.prepare("SELECT id, customer, plate, mechanic, slot FROM visits WHERE active = 1 ORDER BY id").all() as Visit[];
    },
    cancel(id: string) {
      return db.prepare("UPDATE visits SET active = 0 WHERE id = ? AND active = 1").run(id).changes > 0;
    },
  };
}

export type Calendar = ReturnType<typeof schedule>;
