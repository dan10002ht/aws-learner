import { createServer } from "node:http";
import { Conflict, RuleViolation, type CreateSubscription, type openSubscriptions } from "./subscriptions/api.ts";

function reply(body: object, status = 200) {
  if ("error" in body) {
    switch (body.error) {
      case "bad email":
      case "bad quantity":
      case "bad discount":
      case "bad amount":
      case "bad start date":
      case "plan not found":
        return { status: 400, body };
      case "cycle not found":
      case "not found":
        return { status: 404, body };
      default:
        return { status: 409, body };
    }
  }
  return { status, body };
}

export function httpServer({ subs, admin, chargeDueCycles }: ReturnType<typeof openSubscriptions>) {
  async function route(method: string, path: string, body: unknown) {
    const [, root, id, action, extra] = path.split("/");
    if (method === "POST" && root === "subscriptions" && !id) return reply(await subs.createSubscription(body as CreateSubscription), 201);
    if (method === "GET" && root === "subscriptions" && id) return reply(await subs.getSubscription(id));
    if (method === "POST" && root === "subscriptions" && action === "skip") return reply(await subs.change(id, Number(extra)));
    if (method === "POST" && root === "subscriptions" && (action === "pause" || action === "resume" || action === "cancel")) {
      return reply(await subs.change(id, action));
    }
    if (method === "GET" && path === "/admin/subscriptions") return reply(await admin.listSubscriptions());
    if (method === "POST" && root === "admin" && extra === "skip") return reply(await admin.adminSkipCycles(action, (body as { numbers: number[] }).numbers));
    if (method === "POST" && path === "/jobs/charge") {
      await chargeDueCycles((body as { today: string }).today);
      return { status: 200, body: { ok: true } };
    }
    return { status: 404, body: { error: "no route" } };
  }

  return createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    try {
      const out = await route(req.method!, req.url!, raw ? JSON.parse(raw) : {});
      res.writeHead(out.status, { "content-type": "application/json" }).end(JSON.stringify(out.body));
    } catch (e) {
      const out = e instanceof RuleViolation || e instanceof Conflict
        ? reply({ error: e.message })
        : { status: 500, body: { error: String(e) } };
      res.writeHead(out.status, { "content-type": "application/json" }).end(JSON.stringify(out.body));
    }
  });
}
