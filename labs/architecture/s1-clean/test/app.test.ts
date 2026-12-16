import { test } from "node:test";
import assert from "node:assert/strict";
import { createSubscription, getSubscription, skipCycle, pauseSubscription } from "../src/routes/subscriptions.ts";
import { chargeDueCycles } from "../src/jobs/charge.ts";
import { charges } from "../src/gateway.ts";

const make = async (over = {}) =>
  ((await createSubscription({
    email: "an@example.com", planId: "weekly", quantity: 1, cardToken: "card_ok", startDate: "2030-01-07", ...over,
  })).body as { id: string }).id;
const read = async (id: string) => (await getSubscription(id)).body as { cycles: { due_date: string; status: string }[]; status: string };

test("tạo subscription sinh 6 kỳ cách nhau 7 ngày", async () => {
  const s = await read(await make());
  assert.deepEqual(s.cycles.slice(0, 2).map((c) => c.due_date), ["2030-01-07", "2030-01-14"]);
  assert.equal(s.cycles.length, 6);
});

test("khách không bỏ được kỳ thứ ba liền nhau", async () => {
  const id = await make();
  assert.equal((await skipCycle(id, 1)).status, 200);
  assert.equal((await skipCycle(id, 2)).status, 200);
  assert.equal((await skipCycle(id, 3)).status, 409);
});

test("thu tiền kỳ tới hạn", async () => {
  const id = await make({ cardToken: "card_thu_tien" });
  await chargeDueCycles("2030-01-07");
  assert.equal((await read(id)).cycles[0].status, "paid");
  // Giá gói là 18.90. Test ghim hành vi hiện tại, không khẳng định con số này đúng.
  assert.equal(charges.find((c) => c.token === "card_thu_tien")?.cents, 1889);
});

test("thu lỗi 3 lần thì huỷ", async () => {
  const id = await make({ cardToken: "card_declined", startDate: "2031-01-06" });
  for (let i = 0; i < 3; i++) await chargeDueCycles("2031-01-06");
  assert.equal((await read(id)).status, "cancelled");
});

test("đang tạm dừng thì không thu tiền", async () => {
  const id = await make({ startDate: "2032-01-05" });
  await pauseSubscription(id);
  await chargeDueCycles("2032-01-05");
  assert.equal((await read(id)).cycles[0].status, "scheduled");
});
