import { DatabaseSync } from "node:sqlite";

export function seed(path = ":memory:", tenants = ["A", "B"]) {
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE plans(tenant TEXT NOT NULL, id INTEGER NOT NULL, bags INTEGER NOT NULL,
      PRIMARY KEY (tenant, id));
    CREATE TABLE cycles(tenant TEXT NOT NULL, plan INTEGER NOT NULL, n INTEGER NOT NULL,
      PRIMARY KEY (tenant, plan, n), FOREIGN KEY (tenant, plan) REFERENCES plans(tenant, id));
    CREATE TABLE settings(tenant TEXT PRIMARY KEY NOT NULL, cutoff INTEGER NOT NULL);
  `);
  for (const tenant of tenants) {
    db.prepare("INSERT INTO plans VALUES (?, 7, ?)").run(tenant, tenant === "A" ? 2 : 5);
    db.prepare("INSERT INTO settings VALUES (?, ?)").run(tenant, tenant === "A" ? 9 : 11);
    for (let n = 1; n <= 6; n++) db.prepare("INSERT INTO cycles VALUES (?, 7, ?)").run(tenant, n);
  }
  return db;
}
