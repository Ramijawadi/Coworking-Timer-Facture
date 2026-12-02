import type { Session, Settings, ThemeMode } from '../types';

export const STORAGE_KEYS = {
  SETTINGS: 'coworking_settings',
  ACTIVE_SESSIONS: 'coworking_active_sessions',
  HISTORY: 'coworking_history',
  THEME: 'coworking_theme',
} as const;

export const DEFAULT_SETTINGS: Settings = {
  hourlyRateMillimes: 3000,
  coworkingName: 'Espace Coworking',
  minimumAmountMillimes: 0,
};

export function readStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readThemeStorage(): ThemeMode | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const raw = window.localStorage.getItem(STORAGE_KEYS.THEME);
    return raw === 'dark' || raw === 'light' ? raw : null;
  } catch {
    return null;
  }
}

export function writeThemeStorage(theme: ThemeMode): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
    return true;
  } catch {
    return false;
  }
}

export function loadSettings(): Settings {
  const stored = readStorage<Partial<Settings>>(STORAGE_KEYS.SETTINGS, {});
  return {
    hourlyRateMillimes:
      typeof stored.hourlyRateMillimes === 'number' &&
      Number.isFinite(stored.hourlyRateMillimes) &&
      stored.hourlyRateMillimes > 0
        ? Math.round(stored.hourlyRateMillimes)
        : DEFAULT_SETTINGS.hourlyRateMillimes,
    coworkingName:
      typeof stored.coworkingName === 'string' && stored.coworkingName.trim()
        ? stored.coworkingName
        : DEFAULT_SETTINGS.coworkingName,
    minimumAmountMillimes:
      typeof stored.minimumAmountMillimes === 'number' &&
      Number.isFinite(stored.minimumAmountMillimes) &&
      stored.minimumAmountMillimes >= 0
        ? Math.round(stored.minimumAmountMillimes)
        : DEFAULT_SETTINGS.minimumAmountMillimes,
  };
}

export function loadSessions(key: string): Session[] {
  const data = readStorage<unknown>(key, []);
  if (!Array.isArray(data)) {
    return [];
  }
  return data.filter(
    (item): item is Session =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as Session).id === 'string' &&
      typeof (item as Session).startAt === 'string' &&
      typeof (item as Session).hourlyRateMillimes === 'number' &&
      ((item as Session).status === 'active' ||
        (item as Session).status === 'closed')
  );
}
