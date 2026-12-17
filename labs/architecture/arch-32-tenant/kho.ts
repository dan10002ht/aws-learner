import type { DatabaseSync } from "node:sqlite";

type Session = { tenant: string };
type Request = { tenant?: string, id: number };

export function bind(db: DatabaseSync, session: Session, request: Request) {
  const tenant = session.tenant;
  if (!tenant) throw new Error("Thiếu tenant");
  const scope = "WHERE tenant = ? AND id = ?";
  return {
    find(id: number) {
      return db.prepare(`SELECT * FROM plans ${scope}`).all(tenant, id);
    },
    resize(id: number, bags: number) {
      return db.prepare(`UPDATE plans SET bags = ? ${scope}`).run(bags, tenant, id).changes;
    },
  };
}
