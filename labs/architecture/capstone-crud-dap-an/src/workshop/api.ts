import type { DatabaseSync } from "node:sqlite";
import { price, required } from "./rules.ts";

type Ticket = { plate: string; qty: number; paid: number | null };

export function workshop(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE tickets(id INTEGER PRIMARY KEY, plate TEXT, qty INTEGER, paid INTEGER);
    CREATE TABLE stock(leftover INTEGER);
    INSERT INTO stock VALUES (10);
  `);

  function find(id: string) {
    return db.prepare("SELECT plate, qty, paid FROM tickets WHERE id = ?").get(id) as Ticket | undefined;
  }

  function write<T>(action: () => T) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = action();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  return {
    open(plate: string) {
      return db.prepare("INSERT INTO tickets VALUES (NULL, ?, 0, NULL)").run(plate).lastInsertRowid;
    },
    stock() {
      return db.prepare("SELECT leftover FROM stock").get();
    },
    read(id: string) {
      const ticket = find(id);
      return ticket && { ...ticket, total: price(ticket.qty) };
    },
    setQuantity(id: string, qty: number) {
      return write(() => {
        const ticket = find(id);
        if (!ticket) return "missing";
        const delta = required(ticket.qty, qty, ticket.paid);
        if (delta === null) return "conflict";
        const result = db.prepare("UPDATE stock SET leftover = leftover - ? WHERE leftover >= ?").run(delta, delta);
        if (!result.changes) return "conflict";
        db.prepare("UPDATE tickets SET qty = ? WHERE id = ?").run(qty, id);
        return "saved";
      });
    },
    pay(id: string) {
      return write(() => {
        const ticket = find(id);
        if (!ticket) return "missing";
        if (ticket.paid !== null) return "conflict";
        const paid = price(ticket.qty);
        db.prepare("UPDATE tickets SET paid = ? WHERE id = ?").run(paid, id);
        return paid;
      });
    },
  };
}
