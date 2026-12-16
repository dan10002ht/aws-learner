import type { DatabaseSync } from "node:sqlite";
import { skipCycle } from "../app/subscriptions.ts";
import { store } from "./sqlite.ts";

export function post(db: DatabaseSync, id: string, number: number, body: { reason?: unknown }) {
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (!reason) return "invalid";
  return skipCycle(store(db), id, number, reason);
}
