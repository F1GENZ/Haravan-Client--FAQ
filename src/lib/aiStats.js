// Pivot of the flat /api/ai/answer-stats rows into per-day merchant-facing aggregates.
// Outcome vocabulary (worker src/app.ts): ok, cache_hit, answer-null, honeypot, no-install,
// revoked, expired, rate-limited, quota-exhausted, quota-consume-null, answerer-threw.

export const OUTCOME_LABELS = {
  ok: "AI trả lời (tính phí)",
  cache_hit: "AI trả lời (từ cache)",
  "answer-null": "AI không trả lời được",
  "empty-corpus": "Chưa có dữ liệu trả lời",
  expired: "Shop hết hạn dùng thử",
  "quota-exhausted": "Hết hạn mức ngày (50 câu)",
  "quota-consume-null": "Hết hạn mức ngày (50 câu)",
  "answerer-threw": "Lỗi hệ thống AI",
  "haravan-error": "Lỗi kết nối dữ liệu shop",
  "rate-limited": "Bị giới hạn tần suất",
  honeypot: "Bot bị chặn",
  "no-install": "Shop chưa cài app",
  revoked: "App đã gỡ",
};

const emptyAggregate = (day) => ({
  day,
  ok: 0,
  cacheHit: 0,
  answerNull: 0,
  expired: 0,
  quotaExhausted: 0,
  systemError: 0,
  rateLimited: 0,
  honeypot: 0,
  unavailableInstall: 0,
  unknown: 0,
  neurons: 0,
  msWeightedTotal: 0,
  countWeightedTotal: 0,
});

/**
 * @param {Array<{day: string, outcome: string, count: number, neurons: number, ms: number}>} rows
 * @returns one row per day, newest first. `fallback` is every outcome that returns answered:false
 * after a syntactically valid request and therefore makes the hybrid form continue to the merchant
 * queue. honeypot/no-install/revoked stay outside that denominator: they are abuse or impossible
 * for a visible installed storefront, not shopper answer quality.
 */
export function pivotAnswerStats(rows) {
  const byDay = new Map();
  for (const row of rows) {
    if (!row || typeof row.day !== "string") continue;
    if (!byDay.has(row.day)) byDay.set(row.day, emptyAggregate(row.day));
    const agg = byDay.get(row.day);
    const count = Number(row.count) || 0;
    const neurons = Number(row.neurons) || 0;
    const ms = Number(row.ms) || 0;
    agg.neurons += neurons;
    agg.msWeightedTotal += ms;
    agg.countWeightedTotal += count;
    switch (row.outcome) {
      case "ok":
        agg.ok += count;
        break;
      case "cache_hit":
        agg.cacheHit += count;
        break;
      case "answer-null":
      case "empty-corpus":
        agg.answerNull += count;
        break;
      case "expired":
        agg.expired += count;
        break;
      case "quota-exhausted":
      case "quota-consume-null":
        agg.quotaExhausted += count;
        break;
      case "answerer-threw":
      case "haravan-error":
        agg.systemError += count;
        break;
      case "rate-limited":
        agg.rateLimited += count;
        break;
      case "honeypot":
        agg.honeypot += count;
        break;
      case "no-install":
      case "revoked":
        agg.unavailableInstall += count;
        break;
      default:
        agg.unknown += count;
    }
  }
  return [...byDay.values()]
    .sort((a, b) => (a.day < b.day ? 1 : -1))
    .map((agg) => {
      const aiAnswered = agg.ok + agg.cacheHit;
      const fallback = agg.answerNull + agg.expired + agg.quotaExhausted + agg.systemError + agg.rateLimited;
      const shopperTotal = aiAnswered + fallback;
      return {
        ...agg,
        aiAnswered,
        fallback,
        shopperTotal,
        answerRate: shopperTotal > 0 ? aiAnswered / shopperTotal : null,
        // Weighted mean endpoint latency across every recorded event of the day, not only model answers.
        avgMs: agg.countWeightedTotal > 0 ? Math.round(agg.msWeightedTotal / agg.countWeightedTotal) : null,
      };
    });
}

export function sumPeriod(days) {
  const totals = { aiAnswered: 0, fallback: 0, honeypot: 0, unavailableInstall: 0, unknown: 0, neurons: 0, shopperTotal: 0 };
  for (const day of days) {
    totals.aiAnswered += day.aiAnswered;
    totals.fallback += day.fallback;
    totals.honeypot += day.honeypot;
    totals.unavailableInstall += day.unavailableInstall;
    totals.unknown += day.unknown;
    totals.neurons += day.neurons;
    totals.shopperTotal += day.shopperTotal;
  }
  totals.answerRate = totals.shopperTotal > 0 ? totals.aiAnswered / totals.shopperTotal : null;
  return totals;
}

export function formatDay(isoDay) {
  const [year, month, day] = isoDay.split("-");
  return `${day}/${month}/${year}`;
}
