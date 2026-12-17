import { fork } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { TestContext } from "node:test";

export async function service(t: Pick<TestContext, "after">, fault = "") {
  const dir = mkdtempSync(join(tmpdir(), "orders-"));
  const file = join(dir, "delivery.sqlite");
  const child = fork(new URL("../src/delivery/server.ts", import.meta.url), [], {
    env: { ...process.env, DELIVERY_FILE: file, DELIVERY_PORT: "0", FAULT: fault },
  });
  const ready = new Promise<number>((resolve, reject) => {
    child.once("message", (m) => resolve((m as { port: number }).port));
    child.once("exit", () => reject(Error("Delivery exited")));
    child.once("error", reject);
  });
  const port = await ready;
  process.env.DELIVERY_PORT = String(port);
  const orders = new DatabaseSync(file);
  let attempts = 0;
  child.on("message", m => { attempts = (m as { attempt: number }).attempt; });
  async function stop() {
    if (child.exitCode !== null || child.signalCode !== null) return;
    const end = once(child, "exit");
    child.kill();
    await end;
  }
  t.after(async () => {
    await stop();
    orders.close();
    rmSync(dir, { recursive: true, force: true });
  });
  return { orders, stop, attempts: () => attempts };
}
