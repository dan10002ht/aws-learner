import { createServer, type RequestListener, type Server } from "node:http";
import { once } from "node:events";
import assert from "node:assert/strict";

const host = "127.0.0.1";
async function listen(handler: RequestListener, port = 0) {
  const server = createServer(handler).listen(port, host);
  await once(server, "listening");
  return server;
}
function portOf(server: Server) {
  const address = server.address();
  if (!address || typeof address === "string") throw Error("No port");
  return address.port;
}
async function stop(server: Server) {
  const closed = once(server, "close");
  server.close();
  server.closeAllConnections();
  await closed;
}

function escapeText(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
const customer = "An <A&B>";
const library = '<script>window.money = n => (n / 100).toFixed(2)</script>';
function fragment(label: string, cents: number): RequestListener {
  return (req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    const script = req.url === "/own" ? library : "";
    res.end(`${script}<section>${label} — ${escapeText(customer)} <span></span><script>document.currentScript.previousElementSibling.textContent = window.money(${cents})</script></section>`);
  };
}

const billing = await listen(fragment("Đã thu", 1890));
let delivery = await listen(fragment("Giao thứ ba", 0));
const deliveryPort = portOf(delivery);
async function read(port: number, path: string, signal?: AbortSignal) {
  const response = await fetch(`http://${host}:${port}${path}`, { signal, headers: { connection: "close" } });
  if (!response.ok) throw Error(String(response.status));
  return response.text();
}
async function slot(port: number, path: string, name: string) {
  if (path === "/strict") return read(port, path);
  try {
    return await read(port, path, AbortSignal.timeout(300));
  } catch {
    return `<section>${name} tạm gián đoạn</section>`;
  }
}
const shell = await listen(async (req, res) => {
  const path = req.url === "/own" || req.url === "/strict" ? req.url : "/shared";
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  try {
    const parts = await Promise.all([
      slot(portOf(billing), path, "Thanh toán"),
      slot(deliveryPort, path, "Giao hàng"),
    ]);
    res.end(`<!doctype html><meta charset="utf-8"><main>${path === "/own" ? "" : library}${parts.join("")}</main>`);
  } catch {
    res.writeHead(502).end();
  }
});

async function measure(path: string, expected: string) {
  const response = await fetch(`http://${host}:${portOf(shell)}${path}`);
  const html = await response.text();
  const bytes = Buffer.byteLength(html);
  assert.equal(response.status, expected === "" ? 502 : 200);
  if (expected) {
    assert(html.includes(expected) && html.includes("Đã thu"));
    assert(html.includes("An &lt;A&amp;B&gt;") && !html.includes(customer));
  } else assert.equal(bytes, 0);
  console.log(path, response.status, bytes, expected ? "Đã thu | " + expected : "trắng");
  return bytes;
}
try {
  await measure("/shared", "Giao thứ ba");
  await stop(delivery);
  delivery = await listen(fragment("Giao thứ tư", 0), deliveryPort);
  const own = await measure("/own", "Giao thứ tư");
  const shared = await measure("/shared", "Giao thứ tư");
  assert.equal(own - shared, Buffer.byteLength(library));
  if (process.argv.includes("--down")) {
    await stop(delivery);
    await measure("/strict", "");
    await measure("/shared", "Giao hàng tạm gián đoạn");
    delivery = await listen(fragment("Giao thứ tư", 0), deliveryPort);
    await measure("/shared", "Giao thứ tư");
  }
} finally {
  await Promise.all([shell, billing, delivery].filter(s => s.listening).map(stop));
}
