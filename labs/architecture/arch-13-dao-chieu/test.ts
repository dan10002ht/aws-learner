import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve(name, context, next) {
    if (name === "node:sqlite") throw new Error("Test cấm nạp SQLite");
    return next(name, context);
  },
});

const { afterFailure } = await import(process.argv[2] === "truoc" ? "./truoc/app/failure.ts" : "./sau/app/failure.ts");
assert.equal(afterFailure("a", () => 1), "past_due");
assert.equal(afterFailure("b", () => 2), "cancelled");
console.log("2/2 ca qua, không nạp SQLite");
