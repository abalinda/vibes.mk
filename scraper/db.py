"""Database client for the scraper: sends SQL to the vibes-db-api Worker (see db-api/),
which runs it on the Cloudflare D1 database the website reads."""

import os
import time
from types import SimpleNamespace

import requests
from dotenv import load_dotenv

load_dotenv()

URL = os.getenv("DB_API_URL")
TOKEN = os.getenv("DB_API_TOKEN")
TIMEOUT_S = 30
RETRY_WAITS_S = (1, 2, 4)

if not URL or not TOKEN:
    raise ValueError("❌ Missing DB_API_URL or DB_API_TOKEN")


class DbClient:
    def __init__(self):
        self._session = requests.Session()
        self._session.headers["Authorization"] = f"Bearer {TOKEN}"

    def execute(self, sql, args=()):
        return self.batch([(sql, args)])[0]

    def batch(self, statements):
        """Run (sql, args) pairs in one transaction; if one fails, none are applied."""
        payload = {"statements": [{"sql": sql, "args": list(args)} for sql, args in statements]}
        resp = self._post(payload)
        try:
            body = resp.json()
        except ValueError:
            body = {}
        if resp.status_code != 200:
            raise RuntimeError(f"database error (HTTP {resp.status_code}): {body.get('error', 'no details')}")
        return [SimpleNamespace(rows=r["rows"], rows_affected=r["rowsAffected"]) for r in body["results"]]

    def _post(self, payload):
        """Retry network failures and overload. SQL errors come back as 500 and are not retried."""
        for wait in (*RETRY_WAITS_S, None):
            try:
                resp = self._session.post(URL, json=payload, timeout=TIMEOUT_S)
                if resp.status_code not in (429, 502, 503, 504) or wait is None:
                    return resp
            except requests.RequestException:
                if wait is None:
                    raise
            time.sleep(wait)

    def close(self):
        self._session.close()


def get_db_client():
    return DbClient()
