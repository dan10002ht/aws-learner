import { openStore } from "./truoc/adapters/sqlite.ts";
import { administration } from "./truoc/app/admin.ts";
import { subscriptions } from "./truoc/app/subscriptions.ts";
import { listQuery } from "./sau/list.ts";

export function fixture() {
  const { db, store } = openStore(":memory:");
  let created = 0;
  const app = subscriptions(store, () => "s" + ++created, async () => {});
  async function add(planId = "weekly", discountPercent = 0, quantity = 1) {
    const result = await app.createSubscription({
      email: `an${created}@example.com`, planId, quantity, discountPercent,
      cardToken: "card_ok", startDate: "2031-01-06",
    });
    if (!result.id) throw new Error(result.error);
    return result.id;
  }
  return { db, app, add, truoc: administration(store).listSubscriptions, sau: listQuery(db) };
}
