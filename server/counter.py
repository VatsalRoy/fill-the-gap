"""
The visitor counter. It stores ONE number, nothing about the visitor.

Where the number lives:
  * Upstash Redis (free tier), if UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set.
    Use this on Hugging Face Spaces: their free disk is wiped on every restart.
  * otherwise a small JSON file (FTG_COUNTER_FILE, default /data/counter.json if /data exists,
    else ./counter.json). Fine for local runs.
"""
import json
import os
import threading
import urllib.request

KEY = os.environ.get("FTG_COUNTER_KEY", "ftg:visitors")


class Counter:
    def __init__(self):
        self.url = os.environ.get("UPSTASH_REDIS_REST_URL", "").rstrip("/")
        self.token = os.environ.get("UPSTASH_REDIS_REST_TOKEN", "")
        self.backend = "upstash" if self.url and self.token else "file"
        default = "/data/counter.json" if os.path.isdir("/data") else "counter.json"
        self.path = os.environ.get("FTG_COUNTER_FILE", default)
        self.lock = threading.Lock()

    # ---- Upstash REST: GET {url}/get/{key}, {url}/incr/{key}
    def _redis(self, cmd):
        req = urllib.request.Request(f"{self.url}/{cmd}/{KEY}", headers={"Authorization": f"Bearer {self.token}"})
        with urllib.request.urlopen(req, timeout=5) as r:
            return json.load(r).get("result")

    def _read(self):
        try:
            with open(self.path) as f:
                return int(json.load(f).get("count", 0))
        except (OSError, ValueError):
            return 0

    def get(self):
        if self.backend == "upstash":
            try:
                return int(self._redis("get") or 0)
            except Exception:  # noqa: BLE001
                return 0
        return self._read()

    def incr(self):
        if self.backend == "upstash":
            try:
                return int(self._redis("incr"))
            except Exception:  # noqa: BLE001
                return self.get()
        with self.lock:
            n = self._read() + 1
            tmp = self.path + ".tmp"
            with open(tmp, "w") as f:
                json.dump({"count": n}, f)
            os.replace(tmp, self.path)
            return n