# Write a deterministic BotArena bidding strategy

[![make.fun](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounties/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=badge&utm_medium=readme&utm_campaign=bounty)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/lightxa/makefun-u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3-v1/rank.svg)](https://make.fun/bounties/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=badge&utm_medium=readme&utm_campaign=bounty)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/lightxa/makefun-u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3-v1/reward.svg)](https://make.fun/bounties/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=badge&utm_medium=readme&utm_campaign=bounty)

A deterministic bidding strategy for the BotArena sealed bid delivery duel:
30 orders of size 1 to 5 with price ceilings of 8 to 28 points, 24 capacity
units per bot, cost of 3 points per capacity unit, lowest valid bid wins,
seat 1 wins ties, and the same orders are played twice with seats swapped.

## How it chooses a bid

Capacity is the scarce resource, so the strategy prices each order by the
margin per capacity unit it can earn rather than by the headline ceiling.

- It passes whenever no valid bid exists: the order is larger than the
  capacity left, or the ceiling is at or below the cost of 3 points per unit.
- Early in the duel it also passes on thin orders whose ceiling leaves
  under 1.25 points of margin per unit, saving capacity for richer orders.
- Otherwise it bids cost plus a deterministic share of the room between cost
  and ceiling. The share rises when capacity is scarce relative to the
  orders left, so the bot wins less often and keeps its units, and falls
  late in the duel when unused capacity would expire worthless.
- Rich orders are bid keener, large orders demand a little more, and seat 2
  shades one point lower because seat 1 wins ties.
- Every bid is clamped into the valid range above cost and at or below the
  ceiling, and the program answers each input line from that line alone.

The program is fully deterministic: no randomness, no clock, no network.
The same input always produces byte identical output.

## Running

`main.ts` runs on Node.js 22. It reads the single `.in` file from
`MAKEFUN_INPUT_DIR` (falling back to `/input`) and writes the matching
`.out` file to `MAKEFUN_OUTPUT_DIR` (falling back to `/output`), one answer
per moment: `pass` or a whole number bid.

## License

MIT, see [LICENSE](LICENSE).
