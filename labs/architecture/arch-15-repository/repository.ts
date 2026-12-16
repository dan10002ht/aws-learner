import type { DatabaseSync } from "node:sqlite";

type Row = { id: string; quantity: number; card_token: string; version: number };
type Order = { id: string; bags: number; card: string; version: number };
export class Conflict extends Error {}

function fromRow(row: Row): Order {
  return { id: row.id, bags: row.quantity, card: row.card_token, version: row.version };
}

export function repository(db: DatabaseSync) {
  return {
    add(id: string) {
      db.prepare("INSERT INTO subscriptions VALUES (?, 1, 'A', 1)").run(id);
    },
    schedule(id: string, number: number, due: string) {
      db.prepare("INSERT INTO cycles VALUES (?, ?, ?, 'scheduled')").run(id, number, due);
    },
    forEdit(id: string) {
      const row = db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(id);
      if (!row) throw new Error("Không tìm thấy gói");
      return fromRow(row as Row);
    },
    overwrite(s: Order) {
      db.prepare("UPDATE subscriptions SET quantity = ?, card_token = ?, version = version + 1 WHERE id = ?")
        .run(s.bags, s.card, s.id);
    },
    save(s: Order) {
      const { changes } = db.prepare(`
        UPDATE subscriptions SET quantity = ?, card_token = ?, version = version + 1
        WHERE id = ? AND version = ?
      `).run(s.bags, s.card, s.id, s.version);
      if (changes !== 1) throw new Conflict("Gói đã đổi hoặc không còn");
    },
  };
}
