// SPDX-License-Identifier: MIT
// Copyright (c) 2026 lightxa
//
// Short note on how this strategy chooses a bid:
// Capacity is the scarce resource (24 units for 30 orders), so the bot
// prices each order by the margin per capacity unit it can earn, not by
// the headline ceiling. It passes when no valid bid exists, and also
// passes early on orders whose ceiling leaves under 1.25 points of margin
// per unit, saving capacity for richer orders later. Otherwise it bids
// cost plus a deterministic share of the room between cost and ceiling.
// That share rises when capacity is scarce relative to the orders left
// (bid higher, win less often, keep the units) and falls late in the
// duel when unused capacity would otherwise expire worthless. Seat 2
// shades one point lower because seat 1 wins ties. Every bid is clamped
// into (cost, ceiling], so it is always a valid whole number.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const COST_PER_UNIT = 3;
const TOTAL_ORDERS = 30;

function decide(order: number, size: number, ceiling: number, capacity: number, seat: number): string {
  const cost = COST_PER_UNIT * size;
  // No valid bid exists: not enough capacity, or ceiling at or below cost.
  if (size > capacity || ceiling <= cost) return "pass";

  const room = ceiling - cost; // points of margin available at the ceiling
  const ordersLeft = Math.max(1, TOTAL_ORDERS - order + 1);

  // Early in the duel, refuse thin orders: under 1.25 points of margin per
  // capacity unit is not worth spending scarce units while many orders
  // remain. Late, or when capacity is plentiful, take what is offered.
  const marginPerUnit = room / size;
  if (marginPerUnit < 1.25 && ordersLeft > 6 && capacity <= ordersLeft) return "pass";

  // Share of the room to ask for. Start a little above the middle:
  // winning too cheaply early exhausts capacity that later orders would
  // have paid more for, while a higher ask still wins against ceiling
  // bidders and keeps a healthy margin when it wins.
  let share = 0.55;

  // Scarcity: capacity per remaining order. Around 0.8 is the starting
  // pace (24 units, 30 orders). Below that, units are precious, so ask
  // for more of the room; above it, bid keener to actually use them.
  const pace = capacity / ordersLeft;
  if (pace < 0.5) share += 0.25;
  else if (pace < 0.8) share += 0.12;
  else if (pace > 1.6) share -= 0.18;
  else if (pace > 1.1) share -= 0.08;

  // Rich orders (high margin per unit) can be bid keener and still pay
  // well; lean orders need a bigger share to be worth the units.
  if (marginPerUnit >= 3) share -= 0.1;
  else if (marginPerUnit < 1.5) share += 0.1;

  // Large orders tie up many units at once, so demand a little more.
  if (size >= 4) share += 0.05;

  // Endgame: capacity left after the last orders is worth nothing.
  if (ordersLeft <= 3) share -= 0.2;
  else if (ordersLeft <= 6) share -= 0.1;

  if (share < 0.05) share = 0.05;
  if (share > 0.95) share = 0.95;

  let bid = cost + Math.max(1, Math.round(room * share));

  // Seat 1 wins ties, so seat 2 shades one point lower when it can.
  if (seat === 2 && bid > cost + 1) bid -= 1;

  if (bid <= cost) bid = cost + 1;
  if (bid > ceiling) bid = ceiling;
  return String(bid);
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const files = readdirSync(inputDir).filter((f) => f.endsWith(".in")).sort();
  if (files.length === 0) return;
  const name = files[0];
  const text = readFileSync(join(inputDir, name), "utf8");
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  const n = lines.length > 0 ? parseInt(lines[0], 10) : 0;
  const answers: string[] = [];
  for (let i = 0; i < n; i++) {
    const parts = (lines[i + 1] || "").trim().split(/\s+/).map((x) => parseInt(x, 10));
    const [order, size, ceiling, capacity, seat] = parts;
    if ([order, size, ceiling, capacity, seat].some((v) => !Number.isFinite(v))) {
      answers.push("pass");
    } else {
      answers.push(decide(order, size, ceiling, capacity, seat));
    }
  }
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, name.replace(/\.in$/, ".out")), answers.join("\n") + "\n");
}

main();
