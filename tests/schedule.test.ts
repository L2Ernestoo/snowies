import { describe, expect, it } from 'vitest';
import { isWithinSchedule } from '../src/utils/schedule';

describe('isWithinSchedule', () => {
  it('returns true when schedule is false or undefined', () => {
    expect(isWithinSchedule(false)).toBe(true);
    expect(isWithinSchedule(undefined)).toBe(true);
  });

  it('matches recurring MM-DD ranges within the same year', () => {
    expect(
      isWithinSchedule({ from: '12-01', to: '12-31', now: new Date(2026, 11, 15) }),
    ).toBe(true);
    expect(
      isWithinSchedule({ from: '12-01', to: '12-31', now: new Date(2026, 10, 30) }),
    ).toBe(false);
  });

  it('matches cross-year MM-DD ranges (e.g. Dec 1 to Jan 6)', () => {
    expect(
      isWithinSchedule({ from: '12-01', to: '01-06', now: new Date(2026, 11, 24) }),
    ).toBe(true);
    expect(
      isWithinSchedule({ from: '12-01', to: '01-06', now: new Date(2027, 0, 5) }),
    ).toBe(true);
    expect(
      isWithinSchedule({ from: '12-01', to: '01-06', now: new Date(2027, 0, 7) }),
    ).toBe(false);
    expect(
      isWithinSchedule({ from: '12-01', to: '01-06', now: new Date(2026, 6, 15) }),
    ).toBe(false);
  });

  it('matches exact YYYY-MM-DD ranges', () => {
    expect(
      isWithinSchedule({
        from: '2026-12-01',
        to: '2027-01-06',
        now: new Date(2026, 11, 25),
      }),
    ).toBe(true);
    expect(
      isWithinSchedule({
        from: '2026-12-01',
        to: '2027-01-06',
        now: new Date(2025, 11, 25),
      }),
    ).toBe(false);
  });
});
