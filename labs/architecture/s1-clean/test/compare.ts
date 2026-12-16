import assert from "node:assert/strict";
import crypto from "node:crypto";
import { once } from "node:events";
import { Server } from "node:http";
import { syncBuiltinESMExports } from "node:module";
import type { AddressInfo } from "node:net";
import { mock, test } from "node:test";

process.env.DB_FILE = ":memory:";

// Mỗi server tự listen khi import. Cho hệ điều hành chọn cổng để chạy cả hai cùng lúc.
type Version = "s1-clean" | "s2-hexagonal";
async function start(version: "s0-crud" | Version) {
  const src = `../../${version}/src`;
  const hexagonal = version === "s2-hexagonal";
  const adapters = hexagonal ? src + "/adapters" : src;
  let db: typeof import("../src/db.ts").db;
  const { outbox } = await import(`${adapters}/mailer.ts`) as typeof import("../src/mailer.ts");
  const { charges } = await import(`${adapters}/gateway.ts`) as typeof import("../src/gateway.ts");
  const listen = Server.prototype.listen;
  let server!: Server;
  const hook = mock.method(Server.prototype, "listen", function (this: Server) {
    server = this;
    return Reflect.apply(listen, this, [0, "127.0.0.1"]);
  });
  try {
    if (hexagonal) {
      ({ db } = await import(`${src}/main.ts`));
    } else {
      ({ db } = await import(`${src}/db.ts`));
      await import(`${src}/server.ts`);
    }
    if (!server.listening) await once(server, "listening");
  } finally {
    hook.mock.restore();
  }
  const url = "http://127.0.0.1:" + (server.address() as AddressInfo).port;

  async function request(path: string, body?: object) {
    const response = await fetch(url + path, {
      method: body === undefined ? "GET" : "POST",
      body: JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() };
  }

  function snapshot() {
    return structuredClone({
      subscriptions: db.prepare("SELECT * FROM subscriptions ORDER BY id").all(),
      cycles: db.prepare("SELECT * FROM cycles ORDER BY subscription_id, number").all(),
      deliveries: db.prepare("SELECT * FROM deliveries ORDER BY id").all(),
      outbox, charges,
    });
  }

  return { db, server, request, snapshot, charges, outbox };
}

type App = Awaited<ReturnType<typeof start>>;
type Scenario = (call: App["request"], app: App) => Promise<void>;

const weekly = {
  email: "an@example.com", planId: "weekly", quantity: 1, cardToken: "card_ok", startDate: "2030-01-07",
};
const first = { today: weekly.startDate };
const late = { today: "2030-01-28" };
const sub = "/subscriptions";
const admin = "/admin/subscriptions";
const job = "/jobs/charge";

export function compareWithOriginal(version: Version) {
  test(`${version} giữ hành vi HTTP, SQLite, mail và thanh toán của s0`, async (t) => {
    const apps: App[] = [];
    t.after(() => {
      for (const { server, db } of apps) {
        server.close();
        db.close();
      }
      mock.restoreAll();
      syncBuiltinESMExports();
    });

    apps.push(await start("s0-crud"));
    apps.push(await start(version));

    let sequence = 0;
    const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
    mock.method(crypto, "randomUUID", () => uuid(++sequence));
    syncBuiltinESMExports();

    async function compare(name: string, scenario: Scenario) {
      await t.test(name, async () => {
        const traces = [];
        for (const app of apps) {
          sequence = 0;
          app.db.exec("DELETE FROM deliveries; DELETE FROM cycles; DELETE FROM subscriptions");
          app.outbox.length = app.charges.length = 0;
          const trace: unknown[] = [];
          await scenario(async (path, body) => {
            const reply = await app.request(path, body);
            trace.push({ path, reply, ...app.snapshot() });
            return reply;
          }, app);
          traces.push(trace);
        }
        assert.deepEqual(traces[1], traces[0]);
      });
    }

    const id = "/" + uuid(1);
    const customer = sub + id;
    const support = admin + id + "/skip";

    await compare("dữ liệu sai, không tìm thấy, chưa có resume", async (call) => {
      await call(sub, { ...weekly, planId: "unknown" });
      await call(sub, { ...weekly, email: "an" });
      await call(sub, { ...weekly, quantity: 0 });
      await call(customer);
      for (const action of ["pause", "cancel", "skip/1"]) await call(customer + "/" + action, {});
      await call(support, { numbers: [1] });
      await call(sub, weekly);
      await call(customer + "/pause", {});
      assert.equal((await call(customer + "/resume", {})).status, 404);
      await call(customer + "/skip/1", {});
      await call(support, { numbers: [1] });
      await call(job, late);
      assert.equal((await call(sub, { ...weekly, startDate: "bad" })).status, 500);
    });

    await compare("khách bỏ kỳ từ hai phía, admin bỏ vượt giới hạn và huỷ thủ công", async (call) => {
      await call(sub, weekly);
      for (const number of [9, 1, 1, 3, 2, 4, 5]) await call(customer + "/skip/" + number, {});
      await call(support, { numbers: [2, 3, 99] });
      await call(customer);
      await call(customer + "/cancel", {});
      await call(customer + "/pause", {});
      await call(job, late);
      await call(admin);
    });

    await compare("hai màn hình, N+1, thu nhiều kỳ theo thứ tự và chạy lại", async (call, app) => {
      await call(sub, weekly);
      await call(sub, { ...weekly, discountPercent: 25, email: "binh@example.com", cardToken: "card_b" });
      await call(sub, { ...weekly, planId: "monthly", quantity: 3 });
      await call(customer);
      const discounted = await call(sub + "/" + uuid(2));
      assert.equal((discounted.body as { total: string }).total, "14.17");
      const prepare = mock.method(app.db, "prepare");
      try {
        const list = await call(admin);
        assert.equal((list.body as { total: number }[])[1].total, 14.18);
        const queries = prepare.mock.calls.map(({ arguments: [sql] }) => sql);
        assert.equal(queries.filter((sql) => sql.includes("FROM plans")).length, 3);
        assert.equal(queries.filter((sql) => sql.includes("SELECT due_date")).length, 3);
      } finally {
        prepare.mock.restore();
      }
      await call(job, { today: "2030-01-06" });
      await call(job, first);
      assert.equal(app.charges[0].cents, 1889);
      await call(customer + "/skip/1", {});
      await call(support, { numbers: [1, 2] });
      await call(job, late);
      await call(job, late);
      await call(admin);
    });

    const declined = { ...weekly, cardToken: "card_declined" };
    await compare("ba lần từ chối vẫn để các kỳ sau scheduled", async (call) => {
      await call(sub, declined);
      for (let i = 0; i < 3; i++) await call(job, first);
      await call(customer);
      await call(job, late);
    });

    await compare("thử lại thành công sau khi thay thẻ", async (call, { db }) => {
      await call(sub, declined);
      await call(job, first);
      db.exec("UPDATE subscriptions SET card_token = 'card_new'");
      await call(job, first);
    });

    await compare("bốn kỳ cùng quá hạn khi thẻ bị từ chối", async (call) => {
      await call(sub, declined);
      await call(job, late);
    });

    await compare("ghi kỳ thất bại sau khi thu tiền, chạy lại thu trùng", async (call, { db, charges }) => {
      await call(sub, weekly);
      db.exec(`CREATE TEMP TRIGGER fail_write BEFORE UPDATE ON cycles
        BEGIN SELECT RAISE(ABORT, 'write failed'); END`);
      try {
        assert.equal((await call(job, first)).status, 500);
      } finally {
        db.exec("DROP TRIGGER fail_write");
      }
      await call(job, first);
      assert.equal(charges.length, 2);
    });
  });
}
