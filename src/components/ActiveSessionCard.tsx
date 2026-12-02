import { Clock, LogOut, User } from 'lucide-react';
import { calculateSessionPrice, formatMillimes } from '../lib/pricing';
import {
  formatDateFr,
  formatElapsedSeconds,
  formatTime24h,
  getDurationMinutes,
  isSameLocalDay,
} from '../lib/time';
import type { Session } from '../types';

type ActiveSessionCardProps = {
  session: Session;
  now: Date;
  minimumAmountMillimes: number;
  onRequestCheckout: (session: Session) => void;
};

export function ActiveSessionCard({
  session,
  now,
  minimumAmountMillimes,
  onRequestCheckout,
}: ActiveSessionCardProps) {
  const startDate = new Date(session.startAt);
  const elapsedSeconds = Math.max(
    0,
    Math.floor((now.getTime() - startDate.getTime()) / 1000)
  );
  const durationMinutes = getDurationMinutes(startDate, now);
  const estimate = calculateSessionPrice({
    durationMinutes,
    hourlyRateMillimes: session.hourlyRateMillimes,
    minimumAmountMillimes,
  });

  const startedToday = isSameLocalDay(startDate, now);
  const displayName = session.clientName?.trim() || 'Client sans nom';
  const isUnnamed = !session.clientName?.trim();

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-soft backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300/80 dark:border-slate-800/80 dark:bg-slate-900/85 dark:shadow-soft-dark dark:hover:border-indigo-700/80 animate-fade-up">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
              <User className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3
                className={`truncate text-base font-bold ${
                  isUnnamed
                    ? 'italic text-slate-500 dark:text-slate-400'
                    : 'text-slate-900 dark:text-white'
                }`}
              >
                {displayName}
              </h3>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  Entrée {formatTime24h(startDate)}
                </span>
                {!startedToday && (
                  <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    {formatDateFr(startDate)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            En cours
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50/90 p-3.5 dark:bg-slate-950/70">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
              Temps écoulé
            </span>
            <span className="mt-1 block text-xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
              {formatElapsedSeconds(elapsedSeconds)}
            </span>
          </div>

          <div className="text-right">
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
              Estimé (arrondi)
            </span>
            <span className="mt-1 block text-xl font-bold tracking-tight text-indigo-600 tabular-nums dark:text-indigo-400">
              {formatMillimes(estimate.finalMillimes)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
          Tarif : {formatMillimes(session.hourlyRateMillimes)}/h
        </span>

        <button
          type="button"
          onClick={() => onRequestCheckout(session)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-indigo-500/40 dark:bg-indigo-600 dark:hover:bg-indigo-500"
        >
          <LogOut className="h-4 w-4" />
          <span>Terminer</span>
        </button>
      </div>
    </article>
  );
}
