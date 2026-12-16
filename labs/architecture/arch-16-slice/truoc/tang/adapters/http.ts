import type { DatabaseSync } from "node:sqlite";
import { skipCycle } from "../app/subscriptions.ts";
import { store } from "./sqlite.ts";

export function post(db: DatabaseSync, id: string, number: number, body: { reason?: unknown }) {
  return skipCycle(store(db), id, number);
}
