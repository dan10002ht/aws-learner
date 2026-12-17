import { createServer } from "node:http";
import type { DatabaseSync } from "node:sqlite";
import { routes } from "./routes.ts";

export function server(db: DatabaseSync) {
  const route = routes(db);
  return createServer(async (req, res) => {
    const send = (status: number, body: unknown) =>
      res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
    try {
      let raw = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 2048) return send(413, {});
      }
      const body = raw ? JSON.parse(raw) : {};
      if (!body || typeof body !== "object" || Array.isArray(body)) return send(400, {});
      const [status, result] = route(req.method!, req.url!, body);
      send(status, result);
    } catch (error) {
      send(error instanceof SyntaxError ? 400 : 500, {});
    }
  });
}
