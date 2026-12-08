// The Daily Solana Research Formula — entry writer.
// Deterministic, Node 22 stdlib only, no network. Writes the formula
// text to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt)
// after checking the competition gate (1-600 characters, non-whitespace)
// and that the text covers every judging criterion.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "DAILY SOL LOOP (06:00 UTC, cron+GitHub Actions): 1) PULL: Birdeye price/24h vol, Helius RPC tx count+active wallets, Dune SOL DEX volume, Santiment social volume. 2) SCORE: GPT-5 rates 0-10 on momentum, on-chain, sentiment; flag if |24h|>8%, vol>2x 30d avg, wallets +20% DoD. 3) DECIDE: score>=7 +2 confirming signals=ACT (trade memo); 4-6=WATCH; <=3=QUIET. 4) ALERT: Telegram bot, ACT only, dedupe 6h, digest 18:00 UTC; quiet Sunday: one digest, no pings. 5) FAIL LOUD: 429->cache 5m, retry 3x backoff, missing feed=skip+page, log cost <$2/day; PagerDuty if 2 runs fail.";

// Gate: 1-600 characters (non-whitespace), UTF-8 text. The gate counts
// characters, so verify the text survives a UTF-8 round-trip byte-identical.
const nonWs = ENTRY.replace(/\s/g, "");
if (nonWs.length < 1 || nonWs.length > 600) {
  throw new Error(`gate failed: non-whitespace length ${nonWs.length} outside 1-600`);
}
if (ENTRY.trim().length === 0) {
  throw new Error("gate failed: entry is only whitespace");
}
if (Buffer.from(ENTRY, "utf8").toString("utf8") !== ENTRY) {
  throw new Error("gate failed: entry is not valid UTF-8 text");
}

// Coverage: the text must touch every judging criterion, so a later
// edit that drops a named source, a threshold, or the dedupe rule fails
// loudly here instead of silently shipping a weaker formula.
const REQUIRED = [
  ["ordered loop", ["PULL", "SCORE", "DECIDE", "ALERT", "FAIL LOUD"]],
  ["named sources/tools", ["Birdeye", "Helius", "Dune", "Santiment", "GPT-5", "Telegram", "GitHub Actions"]],
  ["daily schedule + signals", ["06:00 UTC", "18:00 UTC", "|24h|>8%", "2x 30d avg", "+20% DoD"]],
  ["alert design", ["ACT only", "dedupe 6h", "digest"]],
  ["real-world failure handling", ["429", "retry 3x", "missing feed", "PagerDuty"]],
];
for (const [criterion, keywords] of REQUIRED) {
  for (const kw of keywords) {
    if (!ENTRY.includes(kw)) {
      throw new Error(`coverage failed: ${criterion} missing "${kw}"`);
    }
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), ENTRY, "utf8");
console.log(`wrote entry.txt: ${ENTRY.length} chars total, ${nonWs.length} non-whitespace`);
