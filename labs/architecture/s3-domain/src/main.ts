import { afterCommit } from "./app/events.ts";
import { randomUUID } from "node:crypto";
import { administration } from "./app/admin.ts";
import { billing } from "./app/charge.ts";
import { subscriptions } from "./app/subscriptions.ts";
import { chargeCard } from "./adapters/gateway.ts";
import { httpServer } from "./adapters/http.ts";
import { sendMail } from "./adapters/mailer.ts";
import { openStore } from "./adapters/sqlite.ts";

export const { db, store } = openStore(process.env.DB_FILE ?? ":memory:");
const publish = afterCommit(store.deliver, sendMail);
const server = httpServer(
  subscriptions(store, () => randomUUID(), publish),
  administration(store),
  billing(store, chargeCard, publish),
);

server.listen(4100, "127.0.0.1", () => console.log("http://localhost:4100"));
