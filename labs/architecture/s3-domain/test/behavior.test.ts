import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { pair } from "./http.ts";
import { weekly } from "./fixture.ts";

const sub = "/subscriptions";
const admin = "/admin/subscriptions";
const job = "/jobs/charge";
const first = { today: weekly.startDate };
const late = { today: "2030-01-28" };
const declined = { ...weekly, cardToken: "card_declined" };
const ok = { status: 200, body: { ok: true } };
const monthly = { ...weekly, planId: "monthly" };

test("đối chiếu s2 và s3 qua HTTP, SQLite, thư và cổng", async t => {
  const { old, current, nextId } = await pair(t);
  type Snapshot = Awaited<ReturnType<typeof old.step>>;
  let customer: string;
  let support: string;

  async function step(path: string, body?: object, difference?: (expected: Snapshot) => void) {
    const expected = await old.step(path, body);
    const actual = await current.step(path, body);
    difference?.(expected);
    assert.deepEqual(actual, expected, path);
    return actual;
  }

  function scenario(name: string, run: () => Promise<void>) {
    return t.test(name, async () => {
      old.reset();
      current.reset();
      const id = nextId();
      customer = sub + "/" + id;
      support = admin + "/" + id + "/skip";
      await run();
    });
  }

  await scenario("giữ lỗi đầu vào, bỏ kỳ hợp lệ, huỷ tay, lịch và mail", async () => {
    for (const bad of [{ planId: "none" }, { email: "bad" }, { quantity: 0 }]) await step(sub, { ...weekly, ...bad });
    await step(customer);
    await step(support, { numbers: [1] });
    await step(sub, weekly);
    for (const n of [9, 1, 1, 3, 2]) await step(customer + "/skip/" + n, {});
    await step(support, { numbers: [4, 4, 99] });
    await step(customer);
    await step(customer + "/cancel", {});
    await step(customer + "/pause", {});
    await step(job, late);
    await step(admin);
  });

  await scenario("admin không thể nối ba kỳ, cả lô giữ nguyên", async () => {
    await step(sub, weekly);
    for (const n of [1, 3]) await step(customer + "/skip/" + n, {});
    await step(support, { numbers: [2, 5] }, s => {
      assert.deepEqual(s.reply, ok);
      s.reply = { status: 409, body: { error: "too many skips in a row" } };
      for (const i of [1, 4]) {
        assert.equal(s.cycles[i].status, "skipped");
        s.cycles[i].status = "scheduled";
      }
    });
  });

  await scenario("admin không bỏ kỳ khi paused", async () => {
    await step(sub, weekly);
    await step(customer + "/pause", {});
    await step(job, late);
    await step(support, { numbers: [1] }, s => {
      s.reply = { status: 409, body: { error: "subscription is not active" } };
      s.cycles[0].status = "scheduled";
    });
  });

  await scenario("pause và cancel lặp không gửi thư trùng", async () => {
    await step(sub, weekly);
    await step(customer + "/pause", {});
    await step(customer + "/pause", {}, s => s.outbox.splice(2, 1));
    await step(customer + "/cancel", {}, s => s.outbox.splice(2, 1));
    await step(customer + "/cancel", {}, s => {
      assert.equal(s.outbox.length, 5);
      s.outbox.splice(4, 1);
      s.outbox.splice(2, 1);
    });
    assert.equal(current.db.prepare("SELECT version FROM subscriptions").get()!.version, 3);
  });

  await scenario("resume mở lại sau pause", async () => {
    await step(sub, weekly);
    await step(customer + "/pause", {});
    await step(customer + "/resume", {}, s => {
      assert.equal(s.reply.status, 404);
      s.reply = ok;
      s.subscriptions[0].status = "active";
      s.outbox.push({ to: weekly.email, subject: "Đã tiếp tục" });
    });
  });

  await scenario("không pause gói past_due", async () => {
    await step(sub, declined);
    await step(job, first);
    await step(customer + "/pause", {}, s => {
      s.reply = { status: 409, body: { error: "past_due" } };
      s.subscriptions[0].status = "past_due";
      s.outbox.pop();
    });
  });

  for (const [field, value, error] of [
    ["startDate", "bad", "bad start date"], ["startDate", "2030-02-30", "bad start date"],
    ["quantity", 1.5, "bad quantity"], ["discountPercent", 101, "bad discount"],
  ] as const) {
    await scenario("từ chối " + field + "=" + value + " không để gói mồ côi", async () => {
      await step(sub, { ...weekly, [field]: value }, s => {
        assert.equal(s.reply.status, value === "bad" ? 500 : 201);
        assert.equal(s.subscriptions.length, 1);
        s.reply = { status: 400, body: { error } };
        s.subscriptions = [];
        s.cycles = [];
        s.outbox = [];
      });
    });
  }

  await scenario("hai màn hình và cổng cùng giá, admin đọc một câu SQL", async () => {
    await step(sub, weekly);
    const id = nextId();
    await step(sub, { ...weekly, discountPercent: 25 });
    nextId();
    await step(sub, { ...monthly, quantity: 3 });
    await step(customer);
    await step(sub + "/" + id, undefined, s => {
      const body = s.reply.body as { total: string };
      assert.equal(body.total, "14.17");
      body.total = "14.18";
    });
    const spies = [old, current].map(app => mock.method(app.db, "prepare"));
    const list = await step(admin);
    assert.equal((list.reply.body as { total: number }[])[1].total, 14.18);
    assert.deepEqual(spies.map(spy => spy.mock.callCount() - 3), [7, 1]);
    for (const spy of spies) spy.mock.restore();
    await step(job, { today: "2030-01-06" });
    const adjust = (s: Snapshot) => {
      assert.deepEqual(s.charges.map(c => c.cents), [1889, 1417, 19350]);
      s.charges[0].cents = 1890;
      s.charges[1].cents = 1418;
      s.cycles[6].amount = 14.18;
    };
    await step(job, first, adjust);
    await step(sub + "/" + id, undefined, s => {
      adjust(s);
      const body = s.reply.body as { total: string; cycles: { amount: number }[] };
      body.total = "14.18";
      body.cycles[0].amount = 14.18;
    });
    assert.equal(current.db.prepare("SELECT amount_cents FROM cycles WHERE subscription_id=? AND number=1").get(id)!.amount_cents, 1418);
  });

  await scenario("giữ thứ tự nhiều kỳ, thay thẻ rồi thử lại và chạy lại job", async () => {
    await step(sub, { ...monthly, cardToken: "card_declined" });
    await step(job, first);
    for (const app of [old, current]) app.db.exec("UPDATE subscriptions SET card_token='card_new'");
    await step(job, first);
    await step(job, { today: "2030-05-01" });
    await step(job, { today: "2030-05-01" });
    await step(customer);
    await step(admin);
  });

  await scenario("từ chối cùng kỳ ba lần huỷ mọi kỳ còn chờ", async () => {
    await step(sub, declined);
    await step(job, first);
    await step(job, first);
    await step(job, first, s => {
      for (const c of s.cycles.slice(1)) {
        assert.equal(c.status, "scheduled");
        c.status = "cancelled";
      }
    });
  });

  await scenario("bốn kỳ quá hạn chỉ thu ba lần, huỷ một lần", async () => {
    await step(sub, declined);
    await step(job, late, s => {
      assert.equal(s.subscriptions[0].failed_count, 4);
      s.subscriptions[0].failed_count = 3;
      for (const c of s.cycles.slice(3)) c.status = "cancelled";
      s.outbox.pop();
    });
  });

  await scenario("lỗi ghi sau thu, chạy lại không trừ tiền lần hai", async () => {
    await step(sub, monthly);
    for (const app of [old, current]) app.db.exec(`CREATE TEMP TRIGGER bad BEFORE UPDATE ON cycles
      BEGIN SELECT RAISE(ABORT, 'write failed'); END`);
    assert.equal((await step(job, first)).reply.status, 500);
    for (const app of [old, current]) app.db.exec("DROP TRIGGER bad");
    await step(job, first, s => {
      assert.equal(s.charges.length, 2);
      s.charges.pop();
    });
  });

  await scenario("mất phản hồi sau thu, thử lại cùng khoá chỉ giao một đơn", async () => {
    await step(sub, { ...monthly, cardToken: "lost_response" });
    await step(job, first, s => {
      s.cycles[0].status = "scheduled";
      s.cycles[0].amount = null;
      s.deliveries.pop();
      s.outbox.pop();
    });
    const end = await step(job, first);
    assert.equal(end.charges.length, 1);
    assert.equal(end.deliveries.length, 1);
  });

  await scenario("sau commit, lỗi tạo đơn không hoàn tác tiền và job không phát lại", async () => {
    await step(sub, monthly);
    for (const app of [old, current]) app.db.exec(`CREATE TEMP TRIGGER bad BEFORE INSERT ON deliveries
      BEGIN SELECT RAISE(ABORT, 'delivery failed'); END`);
    const failed = await step(job, first);
    assert.equal(failed.reply.status, 500);
    assert.equal(failed.cycles[0].status, "paid");
    for (const app of [old, current]) app.db.exec("DROP TRIGGER bad");
    const end = await step(job, first);
    assert.equal(end.charges.length, 1);
    assert.equal(end.deliveries.length, 0);
    assert.equal(end.outbox.length, 1);
  });
});
