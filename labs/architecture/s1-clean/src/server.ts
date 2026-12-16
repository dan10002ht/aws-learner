import { createServer } from "node:http";
import * as subs from "./routes/subscriptions.ts";
import * as admin from "./routes/admin.ts";
import { chargeDueCycles } from "./jobs/charge.ts";

async function route(method: string, path: string, body: unknown) {
  const [, root, id, action, extra] = path.split("/");
  if (method === "POST" && root === "subscriptions" && !id) return subs.createSubscription(body as subs.CreateBody);
  if (method === "GET" && root === "subscriptions" && id) return subs.getSubscription(id);
  if (method === "POST" && root === "subscriptions" && action === "skip") return subs.skipCycle(id, Number(extra));
  if (method === "POST" && root === "subscriptions" && action === "pause") return subs.pauseSubscription(id);
  if (method === "POST" && root === "subscriptions" && action === "cancel") return subs.cancelSubscription(id);
  if (method === "GET" && path === "/admin/subscriptions") return admin.listSubscriptions();
  if (method === "POST" && root === "admin" && extra === "skip") return admin.adminSkipCycles(action, (body as { numbers: number[] }).numbers);
  if (method === "POST" && path === "/jobs/charge") {
    await chargeDueCycles((body as { today: string }).today);
    return { status: 200, body: { ok: true } };
  }
  return { status: 404, body: { error: "no route" } };
}

createServer(async (req, res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  try {
    const out = await route(req.method!, req.url!, raw ? JSON.parse(raw) : {});
    res.writeHead(out.status, { "content-type": "application/json" }).end(JSON.stringify(out.body));
  } catch (e) {
    res.writeHead(500, { "content-type": "application/json" }).end(JSON.stringify({ error: String(e) }));
  }
}).listen(4100, "127.0.0.1", () => console.log("http://localhost:4100"));
