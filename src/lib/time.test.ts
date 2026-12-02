import { describe, expect, it } from 'vitest';
import {
  formatDateFr,
  formatDurationMinutes,
  formatElapsedSeconds,
  formatTime24h,
  getDurationMinutes,
  parseTimeHHmm,
  resolveCheckoutDate,
  resolveStartDateFromTimeInput,
} from './time';

describe('time formatting helpers', () => {
  it('formats durations as Xh YYmin', () => {
    expect(formatDurationMinutes(0)).toBe('0h 00min');
    expect(formatDurationMinutes(4)).toBe('0h 04min');
    expect(formatDurationMinutes(64)).toBe('1h 04min');
    expect(formatDurationMinutes(125)).toBe('2h 05min');
    expect(formatDurationMinutes(1440)).toBe('24h 00min');
  });

  it('formats elapsed seconds as HH:MM:SS', () => {
    expect(formatElapsedSeconds(0)).toBe('00:00:00');
    expect(formatElapsedSeconds(65)).toBe('00:01:05');
    expect(formatElapsedSeconds(3661)).toBe('01:01:01');
  });

  it('formats 24h time and French dates', () => {
    const sample = new Date(2026, 11, 2, 9, 4, 0);
    expect(formatTime24h(sample)).toBe('09:04');
    expect(formatDateFr(sample)).toBe('02/12/2026');
  });
});

describe('time parsing and checkout resolution', () => {
  it('parses valid HH:mm inputs and rejects invalid ones', () => {
    expect(parseTimeHHmm('09:05')).toEqual({ hours: 9, minutes: 5 });
    expect(parseTimeHHmm('23:59')).toEqual({ hours: 23, minutes: 59 });
    expect(parseTimeHHmm('24:00')).toBeNull();
    expect(parseTimeHHmm('12:60')).toBeNull();
    expect(parseTimeHHmm('invalid')).toBeNull();
  });

  it('handles same-day and midnight-crossing checkout resolution', () => {
    const start = new Date(2026, 11, 2, 22, 30, 0);
    const sameDayExit = resolveCheckoutDate(start, '23:45');
    expect(sameDayExit.getDate()).toBe(2);
    expect(getDurationMinutes(start, sameDayExit)).toBe(75);

    const nextDayExit = resolveCheckoutDate(start, '01:00');
    expect(nextDayExit.getDate()).toBe(3);
    expect(getDurationMinutes(start, nextDayExit)).toBe(150);
  });

  it('resolves late-evening check-in entered shortly after midnight to yesterday', () => {
    const earlyMorningNow = new Date(2026, 11, 3, 0, 20, 0);
    const lateEveningStart = resolveStartDateFromTimeInput(
      '23:30',
      earlyMorningNow
    );
    expect(lateEveningStart.getDate()).toBe(2);
    expect(getDurationMinutes(lateEveningStart, earlyMorningNow)).toBe(50);
  });
});
