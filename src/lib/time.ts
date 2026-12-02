function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function toDate(dateOrIso: Date | string): Date {
  return dateOrIso instanceof Date ? new Date(dateOrIso.getTime()) : new Date(dateOrIso);
}

/**
 * Truncates a Date or ISO string down to whole-minute precision (seconds=0, ms=0).
 */
export function floorToMinute(dateOrIso: Date | string): Date {
  const date = toDate(dateOrIso);
  date.setSeconds(0, 0);
  return date;
}

/**
 * Formats a Date or ISO string as 24-hour "HH:mm" in local time.
 */
export function formatTime24h(dateOrIso: Date | string): string {
  const date = toDate(dateOrIso);
  if (Number.isNaN(date.getTime())) {
    return '--:--';
  }
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/**
 * Formats a Date or ISO string as "DD/MM/YYYY" in local time.
 */
export function formatDateFr(dateOrIso: Date | string): string {
  const date = toDate(dateOrIso);
  if (Number.isNaN(date.getTime())) {
    return '--/--/----';
  }
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/**
 * Formats a Date or ISO string as "YYYY-MM-DD" in local time for date inputs and comparisons.
 */
export function toLocalDateKey(dateOrIso: Date | string): string {
  const date = toDate(dateOrIso);
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * Parses an "HH:mm" string into { hours, minutes }, returning null if invalid.
 */
export function parseTimeHHmm(
  value: string
): { hours: number; minutes: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return { hours, minutes };
}

/**
 * Computes whole billing minutes between entry and exit using minute precision.
 */
export function getDurationMinutes(
  startAt: Date | string,
  endAt: Date | string
): number {
  const start = floorToMinute(startAt);
  const end = floorToMinute(endAt);
  const diffMs = end.getTime() - start.getTime();
  if (!Number.isFinite(diffMs) || diffMs <= 0) {
    return 0;
  }
  return Math.round(diffMs / 60_000);
}

/**
 * Formats duration in minutes as "Xh YYmin" (e.g. "1h 04min").
 */
export function formatDurationMinutes(totalMinutes: number): string {
  const safeMinutes =
    Number.isFinite(totalMinutes) && totalMinutes > 0
      ? Math.round(totalMinutes)
      : 0;
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;
  return `${hours}h ${pad2(minutes)}min`;
}

/**
 * Formats live elapsed seconds as "HH:MM:SS" for the active session timer.
 */
export function formatElapsedSeconds(totalSeconds: number): string {
  const safeSeconds =
    Number.isFinite(totalSeconds) && totalSeconds > 0
      ? Math.floor(totalSeconds)
      : 0;
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

/**
 * Resolves a manually edited check-in "HH:mm" to a Date relative to referenceNow.
 * If staff logs a late-evening check-in (18:00+) shortly after midnight (00:00-05:59),
 * it resolves to the previous calendar day.
 */
export function resolveStartDateFromTimeInput(
  startHHmm: string,
  referenceNow: Date = new Date()
): Date {
  const parsed = parseTimeHHmm(startHHmm);
  if (!parsed) {
    return new Date(referenceNow.getTime());
  }

  const resolved = new Date(referenceNow.getTime());
  resolved.setHours(parsed.hours, parsed.minutes, 0, 0);

  if (referenceNow.getHours() < 6 && parsed.hours >= 18) {
    resolved.setDate(resolved.getDate() - 1);
  }

  return resolved;
}

/**
 * Resolves a check-out "HH:mm" time relative to the session start date.
 * If the exit time is earlier than the entry time, it is treated as the next day (midnight crossing).
 */
export function resolveCheckoutDate(
  startAt: Date | string,
  exitHHmm: string
): Date {
  const start = floorToMinute(startAt);
  const parsed = parseTimeHHmm(exitHHmm);
  if (!parsed) {
    return new Date(start.getTime());
  }

  const candidate = new Date(start.getTime());
  candidate.setHours(parsed.hours, parsed.minutes, 0, 0);

  if (candidate.getTime() < start.getTime()) {
    candidate.setDate(candidate.getDate() + 1);
  }

  return candidate;
}

/**
 * Checks whether a timestamp falls on the same local calendar day as referenceNow.
 */
export function isSameLocalDay(
  dateOrIso: Date | string,
  referenceNow: Date = new Date()
): boolean {
  const date = toDate(dateOrIso);
  return (
    date.getFullYear() === referenceNow.getFullYear() &&
    date.getMonth() === referenceNow.getMonth() &&
    date.getDate() === referenceNow.getDate()
  );
}

/**
 * Returns start of current local week (Monday 00:00:00.000).
 */
export function getStartOfWeek(referenceNow: Date = new Date()): Date {
  const start = new Date(referenceNow.getTime());
  const day = start.getDay(); // 0 = Sun, 1 = Mon...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + diffToMonday);
  start.setHours(0, 0, 0, 0);
  return start;
}

/**
 * Returns start of current local month (1st day 00:00:00.000).
 */
export function getStartOfMonth(referenceNow: Date = new Date()): Date {
  const start = new Date(referenceNow.getTime());
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  return start;
}
