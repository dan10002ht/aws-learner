import { fork } from "node:child_process";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
import { request } from "node:http";

const mode = process.argv[2];
assert.ok(["inline", "queue", "burst"].includes(mode));
const child = fork(new URL("./server.ts", import.meta.url), [mode]);
try {
  const [port] = await once(child, "message");
  function call(path: string) {
    return new Promise<{ status: number, body: string, ms: number }>((resolve, reject) => {
      const start = performance.now();
      const req = request({ host: "127.0.0.1", port, path, method: path === "/labels" ? "POST" : "GET" }, res => {
        let body = "";
        res.on("data", chunk => body += chunk);
        res.on("end", () => resolve({ status: res.statusCode!, body, ms: performance.now() - start }));
      });
      req.on("error", reject);
      req.end();
    });
  }

  await call("/plan");
  const times: number[] = [];
  let rejected = 0;
  if (mode === "burst") {
    const responses = await Promise.all(Array.from({ length: 40 }, () => call("/labels")));
    rejected = responses.filter(r => r.status === 429).length;
  } else {
    for (let round = 0; round < 20; round++) {
      const heavy = call("/labels");
      const probes = [5, 15, 25, 35, 45].map(async offset => {
        await wait(offset);
        const light = await call("/plan");
        assert.equal(light.body, "7");
        times.push(light.ms);
      });
      await Promise.all([...probes, wait(100)]);
      assert.equal((await heavy).status, mode === "inline" ? 200 : 202);
    }
    times.sort((a, b) => a - b);
    const p95 = times[Math.ceil(0.95 * times.length) - 1];
    console.log(mode, "n =", times.length, "p95 =", p95.toFixed(2), "ms");
  }
  for (let i = 0; ; i++) {
    const { accepted, done, peak } = JSON.parse((await call("/stats")).body);
    assert.equal(accepted + rejected, mode === "burst" ? 40 : 20);
    if (accepted === done) {
      console.log("xong =", done, "từ chối =", rejected, "chờ cao nhất =", peak);
      break;
    }
    assert.ok(i < 1500, "Quá hạn chờ worker");
    await wait(20);
  }
} finally {
  child.disconnect();
}
