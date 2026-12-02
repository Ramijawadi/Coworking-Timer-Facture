export const MILLIMES_PER_DT = 1000;
export const ROUNDING_STEP_MILLIMES = 500;
export const ROUNDING_HALF_STEP_MILLIMES = 250;

export type PriceCalculationInput = {
  durationMinutes: number;
  hourlyRateMillimes: number;
  minimumAmountMillimes?: number;
};

export type PriceCalculationResult = {
  durationMinutes: number;
  rawMillimes: number;
  roundedMillimes: number;
  finalMillimes: number;
};

/**
 * Calculates raw amount in integer millimes from duration (minutes) and hourly rate (millimes).
 */
export function calculateRawMillimes(
  durationMinutes: number,
  hourlyRateMillimes: number
): number {
  if (
    !Number.isFinite(durationMinutes) ||
    durationMinutes <= 0 ||
    !Number.isFinite(hourlyRateMillimes) ||
    hourlyRateMillimes <= 0
  ) {
    return 0;
  }

  return Math.round((durationMinutes * hourlyRateMillimes) / 60);
}

/**
 * Rounds an amount in millimes to the nearest 500 millimes (0.500 DT).
 * Ties (e.g. x.250 DT or x.750 DT) always round UP.
 */
export function roundToNearestHalfDinar(rawMillimes: number): number {
  if (!Number.isFinite(rawMillimes) || rawMillimes <= 0) {
    return 0;
  }

  const safeRaw = Math.round(rawMillimes);
  return (
    Math.floor((safeRaw + ROUNDING_HALF_STEP_MILLIMES) / ROUNDING_STEP_MILLIMES) *
    ROUNDING_STEP_MILLIMES
  );
}

/**
 * Computes raw, rounded, and final (with optional minimum) prices in integer millimes.
 */
export function calculateSessionPrice({
  durationMinutes,
  hourlyRateMillimes,
  minimumAmountMillimes = 0,
}: PriceCalculationInput): PriceCalculationResult {
  const safeDuration =
    Number.isFinite(durationMinutes) && durationMinutes > 0
      ? Math.round(durationMinutes)
      : 0;

  const rawMillimes = calculateRawMillimes(safeDuration, hourlyRateMillimes);
  const roundedMillimes = roundToNearestHalfDinar(rawMillimes);

  const safeMinimum =
    Number.isFinite(minimumAmountMillimes) && minimumAmountMillimes > 0
      ? Math.round(minimumAmountMillimes)
      : 0;

  const finalMillimes =
    safeMinimum > 0 ? Math.max(roundedMillimes, safeMinimum) : roundedMillimes;

  return {
    durationMinutes: safeDuration,
    rawMillimes,
    roundedMillimes,
    finalMillimes,
  };
}

/**
 * Formats integer millimes as Tunisian Dinar in French format, e.g. "3,500 DT".
 */
export function formatMillimes(
  millimes: number,
  includeCurrency = true
): string {
  const safeMillimes = Number.isFinite(millimes) ? millimes : 0;
  const dtValue = safeMillimes / MILLIMES_PER_DT;

  const formatted = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  })
    .format(dtValue)
    .replace(/[\u00a0\u202f]/g, ' ');

  return includeCurrency ? `${formatted} DT` : formatted;
}

/**
 * Converts decimal DT (e.g. 3.5) to integer millimes (3500).
 */
export function dtToMillimes(dt: number): number {
  if (!Number.isFinite(dt) || dt < 0) {
    return 0;
  }
  return Math.round(dt * MILLIMES_PER_DT);
}

/**
 * Converts integer millimes (3500) to decimal DT (3.5).
 */
export function millimesToDt(millimes: number): number {
  if (!Number.isFinite(millimes)) {
    return 0;
  }
  return millimes / MILLIMES_PER_DT;
}
