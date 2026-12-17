import assert from "node:assert/strict";

let seed = 29;
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 2 ** 32;
}

const trials = 1_000_000;
for (const hops of [0, 1, 2, 3]) {
  let failed = 0;
  let elapsed = 0;
  for (let i = 0; i < trials; i++) {
    let time = 0;
    let ok = true;
    for (let j = 0; j < hops; j++) {
      time += 4 + 8 * random();
      if (random() < 0.01) {
        ok = false;
        break;
      }
    }
    if (ok) elapsed += time;
    else failed++;
  }
  const mean = elapsed / (trials - failed);
  const error = 1 - 0.99 ** hops;
  assert.ok(Math.abs(failed / trials - error) < 0.001);
  assert.ok(Math.abs(mean - 8 * hops) < 0.05);
  console.log(hops, "ms", 8 * hops, mean.toFixed(3), "error%", (100 * error).toFixed(4), (100 * failed / trials).toFixed(4));
}
