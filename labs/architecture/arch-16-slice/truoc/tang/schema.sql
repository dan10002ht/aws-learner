CREATE TABLE subscriptions (id TEXT PRIMARY KEY, status TEXT);
CREATE TABLE cycles (
  subscription_id TEXT, number INTEGER, status TEXT,
  PRIMARY KEY (subscription_id, number)
);
