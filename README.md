# Hyperliquid positioning, five-minute sample

**[Open the interactive chart](https://htmlpreview.github.io/?https://github.com/up-and-down-0618/hl-positions/blob/main/index.html)** · [Free CSV](https://raw.githubusercontent.com/up-and-down-0618/hl-positions/main/whale_features_24h.csv) · [Python script](https://raw.githubusercontent.com/up-and-down-0618/hl-positions/main/analyze.py) · [Offline ZIP](https://raw.githubusercontent.com/up-and-down-0618/hl-positions/main/hyperliquid-free-24h.zip) · [Field guide](field-guide.txt) · [Coverage by market](coverage.csv)

Explore **179 markets** over 24 hours without an account. Change markets, view individual rows or inspect missing values. If your browser displays a file as text, use Save link as. For offline access, unzip the package and open `explore-offline.html` in your browser. Python is optional.

In the sampled BTC perpetual positions, **233 of 288** five-minute closes had more long than short addresses while short positions accounted for more exposure at entry. The same count was 174 for ETH, 103 for HYPE and 86 for SOL. These are overlapping observations of a changing population. The counts do not establish future price direction.

![Five-minute closes with more long addresses but greater short entry exposure. BTC 233, ETH 174, HYPE 103 and SOL 86 out of 288 for each market.](comparison.png)

## Check the coverage

| Market | Rows in the sample | Comparable closes | Closes with no row | Rows missing a comparison value | 28-day closes with imbalance |
|---|---:|---:|---:|---:|---:|
| BTC | 288 | 288 | 0 | 0 | 7,858 / 7,858 |
| ETH | 288 | 288 | 0 | 0 | 7,858 / 7,858 |
| HYPE | 288 | 288 | 0 | 0 | 7,858 / 7,858 |
| SOL | 288 | 288 | 0 | 0 | 7,858 / 7,858 |
| APEX | 227 | 63 | 61 | 164 | 286 / 7,858 |

For example, a backtest that counts every APEX row as a comparable close would use 227 observations where only 63 have both values. The longer reference counts only timestamps with at least one market present. The archive contains 7,858 of 8,064 scheduled closes across those 28 UTC dates.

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
* The 28-day reference in `coverage.csv` contains counts only. The first archive day is partial.

## Usage

The files are available for one person's private research for 12 months from download. Share links to the project. No general redistribution, resale, sublicensing or group display rights are granted. This does not limit platform rights under GitHub's terms.

Independent historical research by Emberdawn Research. No affiliation with Hyperliquid. No signals or investment advice.
