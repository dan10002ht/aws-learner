import { DatabaseSync } from "node:sqlite";
import { httpServer } from "./http.ts";
import { openSubscriptions } from "./subscriptions/api.ts";

export const db = new DatabaseSync(process.env.DB_FILE ?? "subscriptions.sqlite");
const server = httpServer(openSubscriptions(db));
server.listen(4100, "127.0.0.1", () => console.log("http://localhost:4100"));
