# Hyperliquid positioning, five-minute sample

[Explore the chart](https://up-and-down-0618.github.io/hl-positions/) · [Download the CSV](https://up-and-down-0618.github.io/hl-positions/whale_features_24h.csv) · [Python example](analyze.py) · [Field guide](field-guide.txt) · [Coverage counts](coverage.csv)

In the sampled BTC perpetual positions, **233 of 288** five-minute closes had more long than short addresses while short positions accounted for more exposure at entry. The same count was 174 for ETH, 103 for HYPE and 86 for SOL. These are overlapping observations of a changing population. The counts do not establish future price direction.

## Reproduce

Save the CSV and Python script together. Run with Python 3.9+ from that folder. The script checks the original CSV digest and runs offline.

```sh
python analyze.py BTC
python analyze.py HYPE
python analyze.py --all > summary.csv
```

The public file covers 4 December 2026 at 16:00 through 5 December at 15:55 UTC. The key is `(bucket_end_ms, symbol)`. There are 51,367 observed rows and 22 columns. Exclude missing pairs from comparisons and report their count separately. A measured zero remains valid. Never backfill an earlier close with a later position.

* Breadth gives each address with positive exposure the same weight.
* Imbalance weights positions by absolute size times entry price.
* The comparison uses `whale_direction_breadth > 0` and `net_long_short_imbalance < 0`. The script also checks the opposite direction.
* The monitor favors activity and risk triggers. Addresses can belong to the same owner or hedge elsewhere. We do not infer trader intent, liquidation volume or price movement.
* The 28-day reference in `coverage.csv` contains counts only. The first archive day is partial. See the [coverage comparison](https://up-and-down-0618.github.io/hl-positions/?symbol=APEX#archive).

## Usage

The files are available for one person's private research for 12 months from download. Share links to the project. No general redistribution, resale, sublicensing or group display rights are granted. This does not limit platform rights under GitHub's terms.

Independent historical research by Emberdawn Research. No affiliation with Hyperliquid. No signals or investment advice.
