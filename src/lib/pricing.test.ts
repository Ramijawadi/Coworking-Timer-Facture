import { describe, expect, it } from 'vitest';
import {
  calculateRawMillimes,
  calculateSessionPrice,
  dtToMillimes,
  formatMillimes,
  millimesToDt,
  roundToNearestHalfDinar,
} from './pricing';
import {
  formatDurationMinutes,
  getDurationMinutes,
  resolveCheckoutDate,
} from './time';

describe('roundToNearestHalfDinar', () => {
  it('rounds all specification examples accurately with ties rounding UP', () => {
    expect(roundToNearestHalfDinar(3200)).toBe(3000); // 3.200 -> 3.000
    expect(roundToNearestHalfDinar(3250)).toBe(3500); // 3.250 -> 3.500 (tie UP)
    expect(roundToNearestHalfDinar(3300)).toBe(3500); // 3.300 -> 3.500
    expect(roundToNearestHalfDinar(3600)).toBe(3500); // 3.600 -> 3.500
    expect(roundToNearestHalfDinar(3750)).toBe(4000); // 3.750 -> 4.000 (tie UP)
    expect(roundToNearestHalfDinar(3760)).toBe(4000); // 3.760 -> 4.000
    expect(roundToNearestHalfDinar(2100)).toBe(2000); // 2.100 -> 2.000
    expect(roundToNearestHalfDinar(2260)).toBe(2500); // 2.260 -> 2.500
  });

  it('handles zero, negative, and boundary millime values safely', () => {
    expect(roundToNearestHalfDinar(0)).toBe(0);
    expect(roundToNearestHalfDinar(-500)).toBe(0);
    expect(roundToNearestHalfDinar(249)).toBe(0);
    expect(roundToNearestHalfDinar(250)).toBe(500);
    expect(roundToNearestHalfDinar(500)).toBe(500);
    expect(roundToNearestHalfDinar(749)).toBe(500);
    expect(roundToNearestHalfDinar(750)).toBe(1000);
  });
});

describe('calculateSessionPrice', () => {
  it('matches all acceptance criteria at 3.000 DT/h', () => {
    // 09:00 -> 10:04 = 64 min => raw 3200 => 3000
    expect(
      calculateSessionPrice({ durationMinutes: 64, hourlyRateMillimes: 3000 })
    ).toEqual({
      durationMinutes: 64,
      rawMillimes: 3200,
      roundedMillimes: 3000,
      finalMillimes: 3000,
    });

    // 09:00 -> 10:06 = 66 min => raw 3300 => 3500
    expect(
      calculateSessionPrice({ durationMinutes: 66, hourlyRateMillimes: 3000 })
    ).toEqual({
      durationMinutes: 66,
      rawMillimes: 3300,
      roundedMillimes: 3500,
      finalMillimes: 3500,
    });

    // 09:00 -> 10:15 = 75 min => raw 3750 => 4000
    expect(
      calculateSessionPrice({ durationMinutes: 75, hourlyRateMillimes: 3000 })
    ).toEqual({
      durationMinutes: 75,
      rawMillimes: 3750,
      roundedMillimes: 4000,
      finalMillimes: 4000,
    });
  });

  it('handles 0 minutes duration', () => {
    expect(
      calculateSessionPrice({ durationMinutes: 0, hourlyRateMillimes: 3000 })
    ).toEqual({
      durationMinutes: 0,
      rawMillimes: 0,
      roundedMillimes: 0,
      finalMillimes: 0,
    });
  });

  it('handles very long sessions without floating point drift', () => {
    // 14 hours 25 minutes = 865 minutes at 3.000 DT/h
    // 865 * 3000 / 60 = 43250 millimes -> rounds UP on tie to 43500
    expect(
      calculateSessionPrice({ durationMinutes: 865, hourlyRateMillimes: 3000 })
    ).toEqual({
      durationMinutes: 865,
      rawMillimes: 43250,
      roundedMillimes: 43500,
      finalMillimes: 43500,
    });

    // 36 hours (2160 min) at 4.500 DT/h = 162.000 DT
    expect(
      calculateSessionPrice({ durationMinutes: 2160, hourlyRateMillimes: 4500 })
    ).toEqual({
      durationMinutes: 2160,
      rawMillimes: 162000,
      roundedMillimes: 162000,
      finalMillimes: 162000,
    });
  });

  it('applies optional minimum amount after rounding', () => {
    // 10 min at 3.000 DT/h => raw 500, rounded 500, minimum 1500 => final 1500
    expect(
      calculateSessionPrice({
        durationMinutes: 10,
        hourlyRateMillimes: 3000,
        minimumAmountMillimes: 1500,
      })
    ).toEqual({
      durationMinutes: 10,
      rawMillimes: 500,
      roundedMillimes: 500,
      finalMillimes: 1500,
    });

    // Above minimum: minimum has no effect
    expect(
      calculateSessionPrice({
        durationMinutes: 66,
        hourlyRateMillimes: 3000,
        minimumAmountMillimes: 1500,
      }).finalMillimes
    ).toBe(3500);
  });

  it('computes raw millimes cleanly for non-integer divisions', () => {
    // 1 min at 3.500 DT/h => 3500 / 60 = 58.333... -> 58
    expect(calculateRawMillimes(1, 3500)).toBe(58);
  });
});

describe('currency formatting and conversions', () => {
  it('formats millimes in French DT format with 3 decimals', () => {
    expect(formatMillimes(3000)).toBe('3,000 DT');
    expect(formatMillimes(3500)).toBe('3,500 DT');
    expect(formatMillimes(0)).toBe('0,000 DT');
    expect(formatMillimes(12345)).toBe('12,345 DT');
    expect(formatMillimes(3500, false)).toBe('3,500');
  });

  it('converts between DT and integer millimes cleanly', () => {
    expect(dtToMillimes(3.25)).toBe(3250);
    expect(dtToMillimes(0.1 + 0.2)).toBe(300);
    expect(millimesToDt(3750)).toBe(3.75);
  });
});

describe('midnight crossing and duration integration', () => {
  it('calculates midnight-crossing sessions accurately', () => {
    const start = new Date(2026, 11, 2, 23, 0, 0); // 2026-12-02 23:00
    const exit = resolveCheckoutDate(start, '01:15'); // 2026-12-03 01:15
    const durationMinutes = getDurationMinutes(start, exit);

    expect(durationMinutes).toBe(135);
    expect(formatDurationMinutes(durationMinutes)).toBe('2h 15min');

    // 135 min at 3.000 DT/h = 6.750 -> tie rounds UP to 7.000 DT
    expect(
      calculateSessionPrice({ durationMinutes, hourlyRateMillimes: 3000 })
    ).toEqual({
      durationMinutes: 135,
      rawMillimes: 6750,
      roundedMillimes: 7000,
      finalMillimes: 7000,
    });
  });
});
