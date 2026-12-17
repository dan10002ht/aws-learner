import { service } from "./service.ts";
import crypto from "node:crypto";
import { once } from "node:events";
import { Server } from "node:http";
import { syncBuiltinESMExports } from "node:module";
import type { AddressInfo } from "node:net";
import type { DatabaseSync } from "node:sqlite";
import { mock, type TestContext } from "node:test";

// Như s1-clean/test/compare.ts, chạy cả hai main trên cổng do hệ điều hành chọn.
async function start(version: "s4-modular" | "s5-extracted", t: TestContext) {
  const src = "../../" + version + "/src";
  const { charges } = await import(src + "/billing/gateway.ts") as typeof import("../src/billing/gateway.ts");
  const { outbox } = await import(src + "/subscriptions/adapters/mailer.ts") as typeof import("../src/subscriptions/adapters/mailer.ts");
  const listen = Server.prototype.listen;
  let server!: Server;
  const hook = mock.method(Server.prototype, "listen", function (this: Server) {
    server = this;
    return Reflect.apply(listen, this, [0, "127.0.0.1"]);
  });
  let db: DatabaseSync;
  try {
    ({ db } = await import(src + "/main.ts"));
    if (!server.listening) await once(server, "listening");
  } finally {
    hook.mock.restore();
  }
  t.after(() => { server.close(); db.close(); });
  const url = "http://127.0.0.1:" + (server.address() as AddressInfo).port;

  const orders = version === "s4-modular" ? db : (await service(t)).orders;
  function reset() {
    orders.exec("DELETE FROM deliveries");
    db.exec("DELETE FROM cycles; DELETE FROM subscriptions");
    charges.length = outbox.length = 0;
  }

  async function step(path: string, body?: object) {
    const response = await fetch(url + path, {
      method: body === undefined ? "GET" : "POST", body: JSON.stringify(body),
    });
    const reply = { status: response.status, body: await response.json() as unknown };
    return structuredClone({
      reply, charges, outbox,
      subscriptions: db.prepare(`SELECT id, customer_email, plan_id, quantity, discount_percent, status,
        card_token, failed_count, version FROM subscriptions ORDER BY id`).all(),
      cycles: db.prepare(`SELECT subscription_id, number, due_date, status, amount_cents
        FROM cycles ORDER BY subscription_id, number`).all(),
      deliveries: orders.prepare("SELECT * FROM deliveries ORDER BY id").all(),
    });
  }
  return { step, reset, db, orders };
}

export async function pair(t: TestContext) {
  process.env.DB_FILE = ":memory:";
  const old = await start("s4-modular", t);
  const current = await start("s5-extracted", t);
  let sequence = 0;
  mock.method(crypto, "randomUUID", () => "sub-" + sequence);
  syncBuiltinESMExports();
  t.after(() => { mock.restoreAll(); syncBuiltinESMExports(); });
  return { old, current, nextId: () => "sub-" + ++sequence };
}
