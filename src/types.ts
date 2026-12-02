export type SessionStatus = 'active' | 'closed';

export type Session = {
  id: string;
  clientName?: string;
  startAt: string; // ISO 8601 timestamp
  endAt?: string; // ISO 8601 timestamp, set on checkout
  hourlyRateMillimes: number; // Rate captured when the session starts
  rawMillimes?: number;
  finalMillimes?: number;
  status: SessionStatus;
};

export type Settings = {
  hourlyRateMillimes: number; // Default 3000 (3.000 DT)
  coworkingName: string;
  minimumAmountMillimes: number; // Default 0, applied after rounding
};

export type ThemeMode = 'light' | 'dark';

export type HistoryDateFilter = 'today' | 'week' | 'month' | 'custom';

export type ToastItem = {
  id: string;
  type: 'success' | 'info' | 'error';
  message: string;
};
