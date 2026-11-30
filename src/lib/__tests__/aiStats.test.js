import { describe, expect, it } from 'vitest';
import { OUTCOME_LABELS, formatDay, pivotAnswerStats, sumPeriod } from '../aiStats';

const row = (day, outcome, count, neurons = 0, ms = 0) => ({ day, outcome, count, neurons, ms });

describe('pivotAnswerStats', () => {
  it('separates direct answers, fallback-to-queue outcomes and abuse noise', () => {
    const days = pivotAnswerStats([
      row('2026-11-29', 'ok', 3, 21, 3000),
      row('2026-11-29', 'cache_hit', 2, 0, 100),
      row('2026-11-29', 'answer-null', 1, 7, 1200),
      row('2026-11-29', 'quota-exhausted', 1, 0, 4),
      row('2026-11-29', 'rate-limited', 1, 0, 2),
      row('2026-11-29', 'expired', 1, 0, 3),
      row('2026-11-29', 'honeypot', 9, 0, 9),
      row('2026-11-28', 'answerer-threw', 2, 0, 20),
    ]);

    expect(days).toHaveLength(2);
    expect(days[0]).toMatchObject({
      day: '2026-11-29',
      ok: 3,
      cacheHit: 2,
      answerNull: 1,
      quotaExhausted: 1,
      rateLimited: 1,
      expired: 1,
      honeypot: 9,
      aiAnswered: 5,
      fallback: 4,
      shopperTotal: 9,
      neurons: 28,
    });
    expect(days[0].answerRate).toBeCloseTo(5 / 9);
    expect(days[0].avgMs).toBe(Math.round((3000 + 100 + 1200 + 4 + 2 + 3 + 9) / 18));
    expect(days[1]).toMatchObject({ day: '2026-11-28', systemError: 2, fallback: 2, answerRate: 0 });
  });

  it('buckets empty-corpus into answerNull and haravan-error into systemError with Vietnamese labels', () => {
    const days = pivotAnswerStats([
      row('2026-11-30', 'empty-corpus', 3, 0, 15),
      row('2026-11-30', 'haravan-error', 2, 0, 90),
    ]);
    expect(days[0]).toMatchObject({
      day: '2026-11-30',
      answerNull: 3,
      systemError: 2,
      fallback: 5,
      shopperTotal: 5,
      answerRate: 0,
    });
    expect(OUTCOME_LABELS['empty-corpus']).toBeTruthy();
    expect(OUTCOME_LABELS['haravan-error']).toBeTruthy();
  });

  it('returns a null rate when no valid shopper request reached the answer path and tolerates malformed numeric fields', () => {
    const onlyNoise = pivotAnswerStats([row('2026-11-29', 'honeypot', 1, 0, 1)]);
    expect(onlyNoise[0].answerRate).toBeNull();
    expect(onlyNoise[0].shopperTotal).toBe(0);

    const days = pivotAnswerStats([
      row('2026-11-29', 'cache_hit', 1, 0, 10),
      { day: '2026-11-29', outcome: 'ok', count: Number.NaN, neurons: Number.NaN, ms: Number.NaN },
    ]);
    expect(days[0].shopperTotal).toBe(1);
    expect(days[0].answerRate).toBe(1);
  });
});

describe('sumPeriod', () => {
  it('sums the period and rates direct answers against every fallback-to-queue outcome', () => {
    const totals = sumPeriod(pivotAnswerStats([
      row('2026-11-28', 'ok', 2, 14, 2000),
      row('2026-11-28', 'cache_hit', 1, 0, 20),
      row('2026-11-29', 'answer-null', 1, 7, 1000),
      row('2026-11-29', 'quota-consume-null', 1, 0, 2),
    ]));

    expect(totals).toMatchObject({ aiAnswered: 3, fallback: 2, neurons: 21, shopperTotal: 5 });
    expect(totals.answerRate).toBeCloseTo(3 / 5);
  });
});

describe('formatDay', () => {
  it('renders ISO days in merchant-facing order', () => {
    expect(formatDay('2026-11-29')).toBe('29/11/2026');
  });
});
