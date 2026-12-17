import type { DatabaseSync } from "node:sqlite";
import { schedule } from "./schedule/api.ts";
import { recipients } from "./reminders/api.ts";
import { workshop } from "./workshop/api.ts";

export function routes(db: DatabaseSync) {
  const calendar = schedule(db);
  const shop = workshop(db);
  return (method: string, path: string, body: Record<string, any>): [number, unknown] => {
    const { customer, plate, mechanic, slot, qty } = body;
    const valid = (s: unknown) => typeof s === "string" && /^[A-Z0-9-]{1,16}$/.test(s);
    if (method === "POST" && path === "/visits") {
      if (!valid(customer) || !valid(plate) || !valid(mechanic) ||
          !Number.isInteger(slot) || slot < 8 || slot > 17) return [400, {}];
      const id = calendar.book(customer, plate, mechanic, slot);
      return id === null ? [409, {}] : [201, { id }];
    }
    if (method === "GET" && path === "/visits") return [200, calendar.active()];
    const cancel = path.match(/^\/visits\/(\d+)\/cancel$/);
    if (method === "POST" && cancel) return [calendar.cancel(cancel[1]) ? 200 : 404, {}];
    if (method === "POST" && path === "/reminders") return [200, recipients(calendar)];
    if (method === "POST" && path === "/tickets") {
      if (!valid(plate)) return [400, {}];
      return [201, { id: shop.open(plate) }];
    }
    if (method === "GET" && path === "/stock") return [200, shop.stock()];
    const match = path.match(/^\/tickets\/(\d+)(\/pay)?$/);
    if (!match) return [404, {}];
    const id = match[1];
    if (method === "PUT" && !match[2]) {
      if (!Number.isInteger(qty) || qty < 0 || qty > 10) return [shop.read(id) ? 400 : 404, {}];
      const result = shop.setQuantity(id, qty);
      return [result === "missing" ? 404 : result === "saved" ? 200 : 409, {}];
    }
    if (method === "GET" && !match[2]) {
      const ticket = shop.read(id);
      return ticket ? [200, ticket] : [404, {}];
    }
    if (method === "POST" && match[2]) {
      const paid = shop.pay(id);
      if (typeof paid === "number") return [200, { paid }];
      return [paid === "missing" ? 404 : 409, {}];
    }
    return [404, {}];
  };
}
