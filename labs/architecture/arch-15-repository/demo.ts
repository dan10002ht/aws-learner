import { example, transaction } from "./db.ts";
import { create } from "./create.ts";
import { Conflict, repository } from "./repository.ts";

const after = process.argv[2] === "sau";
example((a, b) => {
  const first = repository(a);
  const second = repository(b);
  const run = after ? transaction(a) : (work: () => void) => work();
  try {
    create(first, run, "bad", "sai-ngay");
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    console.log(error.message);
  }
  function count() {
    const row = b.prepare("SELECT (SELECT count(*) FROM subscriptions) AS subs, count(*) AS cycles FROM cycles").get()!;
    console.log(`gói=${row.subs}, kỳ=${row.cycles}`);
  }
  count();
  create(first, run, "s1", "2026-01-01");
  count();
  const x = first.forEdit("s1");
  const y = second.forEdit("s1");
  x.bags = 3;
  y.card = "B";
  const write = after ? "save" : "overwrite";
  first[write](x);
  console.log("Đã lưu số túi");
  try {
    second[write](y);
    console.log("Đã lưu thẻ");
  } catch (error) {
    if (!(error instanceof Conflict)) throw error;
    console.log(error.message);
  }
  const current = first.forEdit("s1");
  console.log(`túi=${current.bags}, thẻ=${current.card}, v=${current.version}`);
});
