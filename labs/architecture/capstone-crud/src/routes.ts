import type { DatabaseSync } from "node:sqlite";

export function routes(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE visits(id INTEGER PRIMARY KEY, customer TEXT, plate TEXT, mechanic TEXT, slot INTEGER, active INTEGER);
    CREATE TABLE tickets(id INTEGER PRIMARY KEY, plate TEXT, qty INTEGER, paid INTEGER);
    CREATE TABLE stock(leftover INTEGER);
    INSERT INTO stock VALUES (10);
  `);
  return (method: string, path: string, body: Record<string, any>): [number, unknown] => {
    const { customer, plate, mechanic, slot, qty } = body;
    const valid = (s: unknown) => typeof s === "string" && /^[A-Z0-9-]{1,16}$/.test(s);
    if (method === "POST" && path === "/visits") {
      if (!valid(customer) || !valid(plate) || !valid(mechanic) ||
          !Number.isInteger(slot) || slot < 8 || slot > 17) return [400, {}];
      const row = db.prepare("INSERT INTO visits VALUES (NULL, ?, ?, ?, ?, 1)").run(customer, plate, mechanic, slot);
      return [201, { id: row.lastInsertRowid }];
    }
    if (method === "GET" && path === "/visits") {
      return [200, db.prepare("SELECT id, customer, plate, mechanic, slot FROM visits WHERE active = 1 ORDER BY id").all()];
    }
    const cancel = path.match(/^\/visits\/(\d+)\/cancel$/);
    if (method === "POST" && cancel) {
      const result = db.prepare("UPDATE visits SET active = 0 WHERE id = ? AND active = 1").run(cancel[1]);
      return result.changes ? [200, {}] : [404, {}];
    }
    if (method === "POST" && path === "/reminders") {
      return [200, db.prepare("SELECT id, customer, slot FROM visits ORDER BY id").all()];
    }
    if (method === "POST" && path === "/tickets") {
      if (!valid(plate)) return [400, {}];
      const row = db.prepare("INSERT INTO tickets VALUES (NULL, ?, 0, NULL)").run(plate);
      return [201, { id: row.lastInsertRowid }];
    }
    if (method === "GET" && path === "/stock") {
      return [200, db.prepare("SELECT leftover FROM stock").get()];
    }
    const match = path.match(/^\/tickets\/(\d+)(\/pay)?$/);
    if (!match) return [404, {}];
    const id = match[1];
    const ticket = db.prepare("SELECT plate, qty, paid FROM tickets WHERE id = ?").get(id);
    if (!ticket) return [404, {}];
    if (method === "PUT" && !match[2]) {
      if (!Number.isInteger(qty) || qty < 0 || qty > 10) return [400, {}];
      const result = db.prepare("UPDATE stock SET leftover = leftover - ? WHERE leftover >= ?").run(qty, qty);
      if (!result.changes) return [409, {}];
      db.prepare("UPDATE tickets SET qty = ? WHERE id = ?").run(qty, id);
      return [200, {}];
    }
    if (method === "GET" && !match[2]) {
      return [200, { ...ticket, total: 50000 + Number(ticket.qty) * 30000 }];
    }
    if (method === "POST" && match[2]) {
      if (ticket.paid !== null) return [409, {}];
      const paid = 50000 + Number(ticket.qty) * 25000;
      db.prepare("UPDATE tickets SET paid = ? WHERE id = ?").run(paid, id);
      return [200, { paid }];
    }
    return [404, {}];
  };
}
