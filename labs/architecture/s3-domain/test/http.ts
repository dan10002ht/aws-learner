import crypto from "node:crypto";
import { once } from "node:events";
import { Server } from "node:http";
import { syncBuiltinESMExports } from "node:module";
import type { AddressInfo } from "node:net";
import type { DatabaseSync } from "node:sqlite";
import { mock, type TestContext } from "node:test";

// Như s1-clean/test/compare.ts, chạy cả hai main trên cổng do hệ điều hành chọn.
async function start(version: "s2-hexagonal" | "s3-domain", t: TestContext) {
  const src = "../../" + version + "/src";
  const { charges } = await import(src + "/adapters/gateway.ts") as typeof import("../src/adapters/gateway.ts");
  const { outbox } = await import(src + "/adapters/mailer.ts") as typeof import("../src/adapters/mailer.ts");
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
  const amount = version === "s3-domain" ? "amount_cents / 100.0 AS amount" : "amount";

  function reset() {
    db.exec("DELETE FROM deliveries; DELETE FROM cycles; DELETE FROM subscriptions");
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
        card_token, failed_count FROM subscriptions ORDER BY id`).all(),
      cycles: db.prepare(`SELECT subscription_id, number, due_date, status, ${amount}
        FROM cycles ORDER BY subscription_id, number`).all(),
      deliveries: db.prepare("SELECT * FROM deliveries ORDER BY id").all(),
    });
  }
  return { step, reset, db };
}

export async function pair(t: TestContext) {
  process.env.DB_FILE = ":memory:";
  const old = await start("s2-hexagonal", t);
  const current = await start("s3-domain", t);
  let sequence = 0;
  mock.method(crypto, "randomUUID", () => "sub-" + sequence);
  syncBuiltinESMExports();
  t.after(() => { mock.restoreAll(); syncBuiltinESMExports(); });
  return { old, current, nextId: () => "sub-" + ++sequence };
}
