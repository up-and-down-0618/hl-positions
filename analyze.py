"""Emberdawn Research | Hyperliquid positioning sample, 4–5 December 2026 UTC.

Save whale_features_24h.csv alongside this file and run python analyze.py BTC
with Python 3.9 or newer. No network requests, third-party libraries or secrets.
Use --all for a cross-symbol CSV summary on stdout.
For one person's private research. See the terms on the sample page.
"""
import argparse
import csv
from collections import defaultdict
from datetime import datetime, timezone
import hashlib
from pathlib import Path
import sys

DIGEST = "bf2dfe9e26d918b9014d4ffb5eb09a81917a32f8c9fa9afdb5bab7a3a32f2475"
START = int(datetime(2026, 12, 4, 16, tzinfo=timezone.utc).timestamp()) * 1000
CLOCK = set(range(START, START + 86400000, 300000))


def summarize(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != DIGEST:
        raise ValueError("File differs from the published sample. Download the original CSV again.")
    seen = defaultdict(set)
    stats = defaultdict(lambda: [0, 0, 0])
    with path.open(encoding="utf-8", newline="") as file:
        for row in csv.DictReader(file):
            coin = row["symbol"]
            end = int(row["bucket_end_ms"])
            if end not in CLOCK or end in seen[coin]:
                raise ValueError("Unexpected timestamp or duplicate key.")
            seen[coin].add(end)
            breadth = row["whale_direction_breadth"]
            exposure = row["net_long_short_imbalance"]
            if breadth == "" or exposure == "":
                continue  # Blank values are unknown. Measured zero is valid.
            breadth, exposure = float(breadth), float(exposure)
            stats[coin][0] += 1
            stats[coin][1] += int(breadth > 0 and exposure < 0)
            stats[coin][2] += int(breadth < 0 and exposure > 0)
    for coin, times in sorted(seen.items()):
        valid, long_count, short_count = stats[coin]
        yield dict(symbol=coin, observed_rows=len(times), missing_rows=len(CLOCK - times),
                   incomplete_pairs=len(times)-valid, valid_pairs=valid,
                   more_longs_larger_shorts=long_count, more_shorts_larger_longs=short_count)


def main():
    parser = argparse.ArgumentParser(description="Compare address breadth with exposure at entry.")
    parser.add_argument("symbol", nargs="?", default="BTC")
    parser.add_argument("--csv", type=Path, default=Path(__file__).with_name("whale_features_24h.csv"))
    parser.add_argument("--all", action="store_true", help="Write a summary of all 179 markets to stdout.")
    args = parser.parse_args()
    try:
        rows = list(summarize(args.csv))
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    if args.all:
        out = csv.DictWriter(sys.stdout, list(rows[0]), lineterminator="\n")
        out.writeheader()
        out.writerows(rows)
        return
    selected = next((r for r in rows if r["symbol"].casefold() == args.symbol.casefold()), None)
    if selected is None:
        parser.error("Symbol not found. Run with --all to list available symbols.")
    print("{symbol} | {valid_pairs} valid pairs out of 288 five-minute closes".format(**selected))
    print("{missing_rows} absent rows, {incomplete_pairs} rows with an unavailable metric".format(**selected))
    print("More long addresses, greater short entry exposure: {more_longs_larger_shorts}".format(**selected))
    print("More short addresses, greater long entry exposure: {more_shorts_larger_longs}".format(**selected))


if __name__ == "__main__":
    main()
