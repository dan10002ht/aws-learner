import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { DatabaseSync } from "node:sqlite";
import { setTimeout as wait } from "node:timers/promises";
import { delivery } from "./store.ts";

const db = new DatabaseSync(process.env.DELIVERY_FILE ?? "delivery.sqlite");
const insert = delivery(db);
let attempts = 0;
const server = createServer(async (req, res) => {
  try {
    if (req.url !== "/orders") return res.writeHead(404).end();
    if (req.method === "GET") {
      const rows = db.prepare("SELECT * FROM deliveries ORDER BY id").all();
      return res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(rows));
    }
    if (req.method !== "POST" || req.headers["content-type"] !== "application/json") return res.writeHead(400).end();
    let raw = "";
    req.setEncoding("utf8");
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 1024) return res.writeHead(413).end();
    }
    const { subscription_id: id, cycle_number: n, status } = JSON.parse(raw) ?? {};
    if (typeof id !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(id) || !Number.isSafeInteger(n) || n < 1 ||
        typeof status !== "string" || !/^[a-z_]{1,40}$/.test(status) ||
        req.headers["idempotency-key"] !== id + ":" + n) return res.writeHead(400).end();
    const first = ++attempts === 1;
    process.send?.({ attempt: attempts });
    if (first && process.env.FAULT === "slow") await wait(450);
    insert(id, n, status);
    if (first && process.env.FAULT === "lost") return res.destroy();
    res.writeHead(204).end();
  } catch (error) {
    res.writeHead(error instanceof SyntaxError ? 400 : 500).end();
  }
});
server.listen(Number(process.env.DELIVERY_PORT ?? 4101), "127.0.0.1", () => {
  const port = (server.address() as AddressInfo).port;
  if (process.send) process.send({ port });
  else console.log("Delivery http://127.0.0.1:" + port);
});
