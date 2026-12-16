export type Discount = (cents: number) => number | Promise<number>;
export type Registry = ReadonlyMap<string, Discount>;
type Line = { name: string; before: number; after: number };

async function runStep(name: string, apply: Discount, before: number, budgetMs: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const started = performance.now();
  const expired = new Error(name + ": quá hạn");
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(expired), budgetMs);
    });
    const after = await Promise.race([apply(before), timeout]);
    if (performance.now() - started >= budgetMs) throw expired;
    if (!Number.isSafeInteger(after) || after < 0 || after > before) {
      throw new Error(name + ": số cent không hợp lệ");
    }
    return after;
  } catch (cause) {
    if (cause === expired) throw expired;
    throw new Error(name + ": không thể tính giá", { cause });
  } finally {
    clearTimeout(timer);
  }
}

export async function quote(cents: number, order: readonly string[], registry: Registry, budgetMs = 100) {
  if (!Number.isSafeInteger(cents) || cents < 0) throw new Error("Giá gốc không hợp lệ");
  if (!Number.isSafeInteger(budgetMs) || budgetMs < 1 || budgetMs > 2147483647) throw new Error("Hạn chờ không hợp lệ");
  if (new Set(order).size !== order.length) throw new Error("Trùng khuyến mãi");
  const steps = order.map((name) => {
    const apply = registry.get(name);
    if (!apply) throw new Error("Không có khuyến mãi " + name);
    return { name, apply };
  });
  const lines: Line[] = [];
  for (const { name, apply } of steps) {
    const before = cents;
    cents = await runStep(name, apply, before, budgetMs);
    lines.push({ name, before, after: cents });
  }
  return { cents, lines };
}
