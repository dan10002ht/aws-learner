import json
import os
from pathlib import Path

import psycopg
from flask import Flask

app = Flask(__name__)
creds = json.loads(os.environ["PG_SECRET"])

def connect():
    return psycopg.connect(
        host=os.environ["DB_HOST"], dbname="props",
        user=creds["username"], password=creds["password"],
        sslmode="verify-full", sslrootcert="/rds-ca.pem", connect_timeout=5)

with connect() as conn:
    conn.execute("CREATE TABLE IF NOT EXISTS props (id int PRIMARY KEY, label text)")
    conn.execute("INSERT INTO props VALUES (1, 'Lantern') ON CONFLICT DO NOTHING")

query = Path(__file__).with_name("query.sql").read_text()
headers = {"X-Release": os.environ["RELEASE"]}

@app.get("/healthz")
def health():
    return {"ok": True}

@app.get("/label")
def label():
    try:
        with connect() as conn:
            row = conn.execute(query).fetchone()
        return {"label": row[0]}, headers
    except psycopg.Error as exc:
        app.logger.error("release=%s sqlstate=%s", headers["X-Release"], exc.sqlstate)
        return {"error": "label unavailable"}, 500, headers
