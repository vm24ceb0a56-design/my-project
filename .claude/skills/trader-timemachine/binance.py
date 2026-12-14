#!/usr/bin/env python3
"""Binance 5-minute klines -> a Yahoo-shaped chart file that timemachine.py --offline reads.

    python3 binance.py ETHUSDT                      # writes trader/data/ETHUSDT-60d5m.json
    python3 timemachine.py run --24h --offline trader/data --symbol ETHUSDT --entry-time 00:20 ...

Uses Binance's public market-data mirror (no key; api.binance.com refuses some regions).
With --24h a session is a whole UTC day (00:00-24:00, 288 bars) and times are UTC; without
it, the time machine uses each day's 9:30-16:00 New York window, weekends included.
"""

import argparse
import json
import os
import time
import urllib.request

HOST = "https://data-api.binance.vision"
STEP_MS = 300_000  # one 5-minute bar


def fetch(symbol, days):
    end = int(time.time() * 1000)
    start = end - days * 86_400_000
    rows = []
    while start < end:
        url = "%s/api/v3/klines?symbol=%s&interval=5m&limit=1000&startTime=%d" % (HOST, symbol, start)
        with urllib.request.urlopen(url, timeout=30) as resp:
            page = json.load(resp)
        if not page:
            break
        rows += page
        start = page[-1][0] + STEP_MS
    return rows


def to_chart(symbol, rows):
    now = time.time() * 1000
    rows = [r for r in rows if r[6] < now]  # complete bars only (close time already passed)
    cols = [[float(r[i]) for r in rows] for i in (1, 2, 3, 4, 5)]
    stamps = [r[0] // 1000 for r in rows]
    assert all(t % 300 == 0 for t in stamps) and stamps == sorted(set(stamps)), "bars not on a clean 5-min grid"
    return {"chart": {"error": None, "result": [{
        "meta": {"symbol": symbol, "dataGranularity": "5m", "currency": "USDT",
                 "regularMarketTime": stamps[-1] + 300 if stamps else None},
        "timestamp": stamps,
        "indicators": {"quote": [dict(zip(("open", "high", "low", "close", "volume"), cols))]},
    }]}}


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("symbol", nargs="?", default="ETHUSDT")
    p.add_argument("--days", type=int, default=60)
    p.add_argument("--out", default="trader/data")
    a = p.parse_args()
    sym = a.symbol.upper()
    chart = to_chart(sym, fetch(sym, a.days))
    os.makedirs(a.out, exist_ok=True)
    path = os.path.join(a.out, "%s-60d5m.json" % sym)
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(chart, fh)
    print("%d bars of %s -> %s" % (len(chart["chart"]["result"][0]["timestamp"]), sym, path))


if __name__ == "__main__":
    main()
