import assert from "node:assert/strict";
import { collect } from "./tach/thu-rule.ts";
import { label } from "./tach/giao-rule.ts";
import { sample as billing } from "./tach/thu-test.ts";
import { sample as shipping } from "./tach/giao-test.ts";

const paid = collect({ ...billing, status: "active", failures: 0 }, 2, 1890);
assert(paid);
const current = billing;
const result = label(shipping, paid);
console.log(`kỳ ${paid.cycle} đã thu | gói hiện ${current.status} | nhãn: ${result}`);
assert(result, "Mất nhãn kỳ đã thu");
