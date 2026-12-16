import type { repository } from "./repository.ts";

type Store = ReturnType<typeof repository>;
type Run = (work: () => void) => void;

export function create(store: Store, run: Run, id: string, startDate: string) {
  run(() => {
    store.add(id);
    const start = new Date(startDate).getTime();
    for (let i = 0; i < 6; i++) {
      const due = new Date(start + i * 7 * 86_400_000).toISOString().slice(0, 10);
      store.schedule(id, i + 1, due);
    }
  });
}
