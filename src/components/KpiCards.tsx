import { Activity, Banknote, CalendarCheck2 } from 'lucide-react';
import { formatMillimes } from '../lib/pricing';

type KpiCardsProps = {
  activeCount: number;
  todayRevenueMillimes: number;
  todaySessionsCount: number;
};

export function KpiCards({
  activeCount,
  todayRevenueMillimes,
  todaySessionsCount,
}: KpiCardsProps) {
  return (
    <section
      aria-label="Indicateurs du jour"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-soft backdrop-blur-md transition hover:border-indigo-200 dark:border-slate-800/80 dark:bg-slate-900/80 dark:shadow-soft-dark dark:hover:border-indigo-900/70">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Sessions actives
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
            <Activity className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {activeCount}
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {activeCount <= 1 ? 'client présent' : 'clients présents'}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-soft backdrop-blur-md transition hover:border-emerald-200 dark:border-slate-800/80 dark:bg-slate-900/80 dark:shadow-soft-dark dark:hover:border-emerald-900/70">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Revenu du jour
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
            <Banknote className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3">
          <span className="text-3xl font-bold tracking-tight text-emerald-600 tabular-nums dark:text-emerald-400">
            {formatMillimes(todayRevenueMillimes)}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-soft backdrop-blur-md transition hover:border-violet-200 dark:border-slate-800/80 dark:bg-slate-900/80 dark:shadow-soft-dark dark:hover:border-violet-900/70">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Sessions aujourd&apos;hui
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400">
            <CalendarCheck2 className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {todaySessionsCount}
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {todaySessionsCount <= 1 ? 'session clôturée' : 'sessions clôturées'}
          </span>
        </div>
      </div>
    </section>
  );
}
