import { openTwo, show } from "../db.ts";
import { SubscriptionRepository } from "./repository.ts";

const attempt = (label: string, work: () => void) => {
  try {
    work();
    console.log(label, "được");
  } catch (e) {
    console.log(label, "bị chặn:", (e as Error).message);
  }
};

// Ca 1: khách và admin cùng gọi một phương thức.
{
  const [db] = openTwo();
  const repo = new SubscriptionRepository(db);
  for (const [who, n] of [["khách bỏ 1", 1], ["khách bỏ 2", 2], ["admin bỏ 3", 3]] as const)
    attempt(who, () => {
      const sub = repo.get("s1");
      sub.skip(n);
      repo.save(sub);
    });
  console.log("kết quả:", show(db));
}

// Ca 2: hai request cùng đọc version 2, rồi lần lượt ghi.
{
  const [a, b] = openTwo();
  const repoA = new SubscriptionRepository(a);
  const repoB = new SubscriptionRepository(b);
  const first = repoA.get("s1");
  first.skip(1);
  repoA.save(first);

  const seenByA = repoA.get("s1");
  const seenByB = repoB.get("s1");
  attempt("A bỏ 2", () => { seenByA.skip(2); repoA.save(seenByA); });
  attempt("B bỏ 3", () => { seenByB.skip(3); repoB.save(seenByB); });
  attempt("B đọc lại rồi bỏ 3", () => { const again = repoB.get("s1"); again.skip(3); repoB.save(again); });
  console.log("kết quả:", show(a));
}
