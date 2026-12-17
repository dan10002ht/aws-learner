import type { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { billing } from "../billing/api.ts";
import { delivery } from "../delivery/api.ts";
import { administration } from "./app/admin.ts";
import { renewals } from "./app/charge.ts";
import { afterCommit } from "./app/events.ts";
import { subscriptions } from "./app/subscriptions.ts";
import { sendMail } from "./adapters/mailer.ts";
import { openStore } from "./adapters/sqlite.ts";

export { RuleViolation } from "./domain/errors.ts";
export { Conflict } from "./app/ports.ts";
export type { CreateSubscription } from "./app/subscriptions.ts";

export function openSubscriptions(db: DatabaseSync) {
  const store = openStore(db);
  const publish = afterCommit(delivery(db), sendMail);
  return {
    subs: subscriptions(store, () => randomUUID(), publish),
    admin: administration(store),
    chargeDueCycles: renewals(store, billing(db), publish),
  };
}
