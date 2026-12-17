import { createServer } from "node:http";
import { Worker } from "node:worker_threads";
import { once } from "node:events";
import { work } from "./viec.ts";

const limit = 4;
const queue: number[] = [];
const worker = process.argv[2] === "inline" ? null : new Worker(new URL("./viec.ts", import.meta.url));
let busy = false;
let accepted = 0;
let done = 0;
let peak = 0;

function dispatch() {
  if (busy || !queue.length) return;
  busy = true;
  worker!.postMessage(queue.shift());
}

if (worker) {
  await once(worker, "message");
  worker.on("message", () => {
    done++;
    busy = false;
    dispatch();
  });
}

const server = createServer((req, res) => {
  if (req.url === "/plan") return res.end("7");
  if (req.url === "/stats") return res.end(JSON.stringify({ accepted, done, peak }));
  if (req.url !== "/labels" || req.method !== "POST") return res.writeHead(404).end();
  if (!worker) {
    work(++accepted);
    done++;
    return res.writeHead(200).end();
  }
  if (queue.length >= limit) return res.writeHead(429).end();
  queue.push(++accepted);
  dispatch();
  peak = Math.max(peak, queue.length);
  res.writeHead(202).end();
});

server.listen(0, "127.0.0.1", () => {
  const address = server.address();
  if (address && typeof address !== "string") process.send!(address.port);
});
process.on("disconnect", () => {
  server.close();
  worker?.terminate();
});
