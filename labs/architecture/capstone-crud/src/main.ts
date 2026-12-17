import { DatabaseSync } from "node:sqlite";
import { server } from "./http.ts";

server(new DatabaseSync(":memory:")).listen(4141, "127.0.0.1", () => console.log("http://127.0.0.1:4141"));
