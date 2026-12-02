import {
  Calendar,
  Download,
  History as HistoryIcon,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { downloadSessionsCsv } from '../lib/csv';
import { formatMillimes } from '../lib/pricing';
import {
  formatDateFr,
  formatDurationMinutes,
  formatTime24h,
  getDurationMinutes,
  getStartOfMonth,
  getStartOfWeek,
  isSameLocalDay,
  toLocalDateKey,
} from '../lib/time';
import type { HistoryDateFilter, Session } from '../types';

type HistoryTableProps = {
  sessions: Session[];
  onDeleteSession: (sessionId: string) => void;
  onOpenReceipt: (session: Session) => void;
  onNotifyExport: (count: number) => void;
};

const FILTER_OPTIONS: { id: HistoryDateFilter; label: string }[] = [
  { id: 'today', label: "Aujourd'hui" },
  { id: 'week', label: 'Cette semaine' },
  { id: 'month', label: 'Ce mois' },
  { id: 'custom', label: 'Plage personnalisée' },
];

export function HistoryTable({
  sessions,
  onDeleteSession,
  onOpenReceipt,
  onNotifyExport,
}: HistoryTableProps) {
  const [filter, setFilter] = useState<HistoryDateFilter>('today');
  const [customFrom, setCustomFrom] = useState(() => toLocalDateKey(new Date()));
  const [customTo, setCustomTo] = useState(() => toLocalDateKey(new Date()));
  const [pendingDelete, setPendingDelete] = useState<Session | null>(null);

  useEffect(() => {
    if (!pendingDelete) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setPendingDelete(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingDelete]);

  const filteredSessions = useMemo(() => {
    const now = new Date();
    const weekStart = getStartOfWeek(now);
    const monthStart = getStartOfMonth(now);

    return sessions
      .filter((session) => {
        const refIso = session.endAt ?? session.startAt;
        const refDate = new Date(refIso);

        if (filter === 'today') {
          return isSameLocalDay(refDate, now);
        }
        if (filter === 'week') {
          return refDate >= weekStart;
        }
        if (filter === 'month') {
          return refDate >= monthStart;
        }

        const dateKey = toLocalDateKey(refDate);
        const afterFrom = !customFrom || dateKey >= customFrom;
        const beforeTo = !customTo || dateKey <= customTo;
        return afterFrom && beforeTo;
      })
      .sort((a, b) => {
        const aTime = new Date(a.endAt ?? a.startAt).getTime();
        const bTime = new Date(b.endAt ?? b.startAt).getTime();
        return bTime - aTime;
      });
  }, [sessions, filter, customFrom, customTo]);

  const totalRevenueMillimes = useMemo(
    () =>
      filteredSessions.reduce(
        (sum, session) => sum + (session.finalMillimes ?? 0),
        0
      ),
    [filteredSessions]
  );

  const handleExportCsv = () => {
    if (filteredSessions.length === 0) {
      return;
    }
    downloadSessionsCsv(filteredSessions);
    onNotifyExport(filteredSessions.length);
  };

  return (
    <section
      aria-labelledby="history-heading"
      className="space-y-5 animate-fade-up"
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-soft backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/80 dark:shadow-soft-dark sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2
              id="history-heading"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Historique des sessions
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {filteredSessions.length}{' '}
              {filteredSessions.length <= 1
                ? 'session sur la période'
                : 'sessions sur la période'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/80 px-4 py-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/50">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                Total période
              </span>
              <span className="text-xl font-extrabold text-emerald-700 tabular-nums dark:text-emerald-300">
                {formatMillimes(totalRevenueMillimes)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredSessions.length === 0}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-4 w-4" />
              <span>Exporter CSV</span>
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Filtrer par période"
            className="flex flex-wrap gap-1.5"
          >
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setFilter(option.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  filter === option.id
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {filter === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-slate-400" />
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                Du
                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                />
              </label>
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                Au
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                />
              </label>
            </div>
          )}
        </div>
      </div>

      {filteredSessions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/90 bg-white/60 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <HistoryIcon className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-800 dark:text-slate-100">
            Aucune session enregistrée
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Aucune session clôturée ne correspond à cette période. Terminez une
            session active ou changez le filtre de dates.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 shadow-soft dark:border-slate-800/80 dark:bg-slate-900/85 dark:shadow-soft-dark">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Client</th>
                  <th className="px-4 py-3.5">Entrée</th>
                  <th className="px-4 py-3.5">Sortie</th>
                  <th className="px-4 py-3.5">Durée</th>
                  <th className="px-4 py-3.5">Tarif</th>
                  <th className="px-4 py-3.5">Brut</th>
                  <th className="px-4 py-3.5">Final</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredSessions.map((session) => {
                  const endAt = session.endAt ?? session.startAt;
                  const durationMinutes = getDurationMinutes(
                    session.startAt,
                    endAt
                  );
                  const displayName =
                    session.clientName?.trim() || 'Client sans nom';
                  const isUnnamed = !session.clientName?.trim();

                  return (
                    <tr
                      key={session.id}
                      className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600 tabular-nums dark:text-slate-300">
                        {formatDateFr(session.startAt)}
                      </td>
                      <td
                        className={`max-w-[180px] truncate px-4 py-3.5 font-semibold ${
                          isUnnamed
                            ? 'italic text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {displayName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-700 tabular-nums dark:text-slate-300">
                        {formatTime24h(session.startAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-700 tabular-nums dark:text-slate-300">
                        {formatTime24h(endAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-700 tabular-nums dark:text-slate-300">
                        {formatDurationMinutes(durationMinutes)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-500 tabular-nums dark:text-slate-400">
                        {formatMillimes(session.hourlyRateMillimes)}/h
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-500 tabular-nums dark:text-slate-400">
                        {formatMillimes(session.rawMillimes ?? 0)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                        {formatMillimes(session.finalMillimes ?? 0)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onOpenReceipt(session)}
                            aria-label={`Imprimer le reçu de ${displayName}`}
                            title="Reçu imprimable"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-400"
                          >
                            <Printer className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(session)}
                            aria-label={`Supprimer la session de ${displayName}`}
                            title="Supprimer"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setPendingDelete(null);
            }
          }}
        >
          <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-fade-up">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400">
                <Trash2 className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                aria-label="Fermer"
                className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3
              id="delete-confirm-title"
              className="mt-4 text-lg font-bold text-slate-900 dark:text-white"
            >
              Supprimer cette session ?
            </h3>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              La session de{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {pendingDelete.clientName?.trim() || 'Client sans nom'}
              </span>{' '}
              ({formatMillimes(pendingDelete.finalMillimes ?? 0)}) sera
              définitivement effacée de l&apos;historique.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Annuler
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  onDeleteSession(pendingDelete.id);
                  setPendingDelete(null);
                }}
                className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-500"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
