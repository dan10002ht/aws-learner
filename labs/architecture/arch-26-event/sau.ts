import assert from "node:assert/strict";
import { openStore } from "../s3-domain/src/adapters/sqlite.ts";
import { billing } from "../s3-domain/src/app/charge.ts";
import { afterCommit } from "../s3-domain/src/app/events.ts";
import { make, weekly } from "../s3-domain/test/fixture.ts";

for (const mode of ["lỗi lưu", "đúng", "lỗi đơn"]) {
  const { db, store } = openStore(":memory:");
  store.save(make("a"));
  const trace: string[] = [];
  const publish = afterCommit((id, number) => {
    store.deliver(id, number);
    trace.push("deliver");
  }, async (_, subject) => {
    assert.equal(subject, "Đã thu tiền kỳ 1");
    trace.push("mail");
  });
  const charge = billing({
    ...store,
    save(sub) {
      store.save(sub);
      trace.push("save");
    },
  }, async () => {
    trace.push("collect");
    return { ok: true };
  }, async (id, email, event) => {
    assert.deepEqual(event, { type: "CyclePaid", number: 1 });
    trace.push(event.type);
    await publish(id, email, event);
  });
  const run = () => charge(weekly.startDate);
  if (mode === "đúng") await run();
  else {
    const operation = mode === "lỗi đơn" ? "INSERT ON deliveries" : "UPDATE ON cycles";
    db.exec(`CREATE TEMP TRIGGER bad BEFORE ${operation} BEGIN SELECT RAISE(ABORT, 'stop'); END`);
    await assert.rejects(run(), /stop/);
    db.exec("DROP TRIGGER bad");
    if (mode === "lỗi đơn") await run();
  }
  const status = store.get("a")!.snapshot().cycles[0].status;
  const orders = db.prepare("SELECT * FROM deliveries").all();
  console.log(mode, "|", trace.join(" → "), "|", status, "| đơn:", orders.length);
  const saved = mode !== "lỗi lưu";
  const delivered = mode === "đúng";
  assert.equal(status, saved ? "paid" : "scheduled");
  assert.equal(orders.length, delivered ? 1 : 0);
  if (delivered) assert.equal(orders[0].status, "preparing");
  assert.deepEqual(trace, ["collect", ...(saved ? ["save", "CyclePaid"] : []),
    ...(delivered ? ["deliver", "mail"] : [])]);
  db.close();
}
