import { pbkdf2Sync } from "node:crypto";
import { isMainThread, parentPort } from "node:worker_threads";

export function work(id: number) {
  return pbkdf2Sync(String(id), "lab", 600000, 32, "sha256").toString("hex");
}

if (!isMainThread) {
  parentPort!.on("message", id => parentPort!.postMessage(work(id)));
  parentPort!.postMessage("ready");
}
