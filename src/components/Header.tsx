import { Clock, History, Settings as SettingsIcon, Sparkles } from 'lucide-react';
import { formatMillimes } from '../lib/pricing';
import { formatTime24h } from '../lib/time';
import type { ThemeMode } from '../types';
import { ThemeToggle } from './ThemeToggle';

export type AppTab = 'sessions' | 'history';

type HeaderProps = {
  coworkingName: string;
  hourlyRateMillimes: number;
  now: Date;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  activeCount: number;
  historyCount: number;
  onOpenSettings: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
};

export function Header({
  coworkingName,
  hourlyRateMillimes,
  now,
  activeTab,
  onTabChange,
  activeCount,
  historyCount,
  onOpenSettings,
  theme,
  onToggleTheme,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-slate-50/80 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
                {coworkingName}
              </h1>
              <span className="hidden rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 tabular-nums dark:border-indigo-800/70 dark:bg-indigo-950/70 dark:text-indigo-300 sm:inline-flex">
                {formatMillimes(hourlyRateMillimes)}/h
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Suivi du temps &amp; facturation •{' '}
              <span className="font-medium text-slate-700 tabular-nums dark:text-slate-300">
                {formatTime24h(now)}
              </span>
            </p>
          </div>
        </div>

        <nav
          aria-label="Navigation principale"
          className="order-3 flex w-full items-center gap-1 rounded-2xl border border-slate-200/80 bg-white/75 p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900/75 sm:order-2 sm:w-auto"
        >
          <button
            type="button"
            onClick={() => onTabChange('sessions')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition sm:flex-initial ${
              activeTab === 'sessions'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>Sessions</span>
            {activeCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                  activeTab === 'sessions'
                    ? 'bg-white/20 text-white'
                    : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                }`}
              >
                {activeCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('history')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition sm:flex-initial ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <History className="h-4 w-4" />
            <span>Historique</span>
            {historyCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                  activeTab === 'history'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {historyCount}
              </span>
            )}
          </button>
        </nav>

        <div className="order-2 flex items-center gap-2 sm:order-3">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-3.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <SettingsIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            <span className="hidden sm:inline">Paramètres</span>
          </button>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>
    </header>
  );
}
