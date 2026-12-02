import { Check, Clock, Moon, Printer, RotateCcw, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { calculateSessionPrice, formatMillimes } from '../lib/pricing';
import {
  floorToMinute,
  formatDateFr,
  formatDurationMinutes,
  formatTime24h,
  getDurationMinutes,
  isSameLocalDay,
  parseTimeHHmm,
  resolveCheckoutDate,
} from '../lib/time';
import type { Session } from '../types';

type CheckoutDialogProps = {
  session: Session | null;
  minimumAmountMillimes: number;
  onCancel: () => void;
  onConfirm: (payload: {
    sessionId: string;
    endAt: Date;
    rawMillimes: number;
    finalMillimes: number;
    printReceipt?: boolean;
  }) => void;
};

export function CheckoutDialog({
  session,
  minimumAmountMillimes,
  onCancel,
  onConfirm,
}: CheckoutDialogProps) {
  const [exitTime, setExitTime] = useState(() => formatTime24h(new Date()));
  const [useNow, setUseNow] = useState(true);

  useEffect(() => {
    if (session) {
      setExitTime(formatTime24h(new Date()));
      setUseNow(true);
    }
  }, [session]);

  useEffect(() => {
    if (!session) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [session, onCancel]);

  if (!session) {
    return null;
  }

  const startDate = new Date(session.startAt);
  const startMinute = floorToMinute(startDate);
  const isValidExit = parseTimeHHmm(exitTime) !== null;

  const endDate = useNow
    ? floorToMinute(new Date())
    : isValidExit
      ? resolveCheckoutDate(startMinute, exitTime)
      : startMinute;

  const crossesMidnight =
    !useNow && isValidExit && !isSameLocalDay(startMinute, endDate);

  const durationMinutes = getDurationMinutes(startMinute, endDate);
  const price = calculateSessionPrice({
    durationMinutes,
    hourlyRateMillimes: session.hourlyRateMillimes,
    minimumAmountMillimes,
  });

  const displayName = session.clientName?.trim() || 'Client sans nom';

  const submitCheckout = (printReceipt = false) => {
    if (!useNow && !isValidExit) {
      return;
    }
    onConfirm({
      sessionId: session.id,
      endAt: endDate,
      rawMillimes: price.rawMillimes,
      finalMillimes: price.finalMillimes,
      printReceipt,
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submitCheckout(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-dialog-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-fade-up sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300">
              Clôture de session
            </span>
            <h2
              id="checkout-dialog-title"
              className="mt-2 text-xl font-bold text-slate-900 dark:text-white"
            >
              {displayName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tarif appliqué : {formatMillimes(session.hourlyRateMillimes)}/h
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Fermer la fenêtre"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
              Heure d&apos;entrée
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                {formatTime24h(startMinute)}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {formatDateFr(startMinute)}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-3.5 dark:border-indigo-900/60 dark:bg-indigo-950/30">
            <div className="flex items-center justify-between">
              <label
                htmlFor="checkout-exit-time"
                className="text-xs font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300"
              >
                Heure de sortie
              </label>
              {!useNow && (
                <button
                  type="button"
                  onClick={() => {
                    setUseNow(true);
                    setExitTime(formatTime24h(new Date()));
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  <RotateCcw className="h-3 w-3" />
                  Maintenant
                </button>
              )}
            </div>
            <div className="mt-1 flex items-center gap-2">
              <Clock className="h-4 w-4 text-indigo-500" />
              <input
                id="checkout-exit-time"
                type="time"
                required
                value={exitTime}
                onChange={(e) => {
                  setUseNow(false);
                  setExitTime(e.target.value);
                }}
                className="w-full rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-base font-bold text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-indigo-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
            {crossesMidnight && (
              <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                <Moon className="h-3 w-3" />
                Lendemain ({formatDateFr(endDate)})
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">Durée totale</span>
            <span className="font-bold text-slate-900 tabular-nums dark:text-white">
              {formatDurationMinutes(durationMinutes)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">Montant brut</span>
            <span className="font-semibold text-slate-700 tabular-nums dark:text-slate-300">
              {formatMillimes(price.rawMillimes)}
            </span>
          </div>
          {minimumAmountMillimes > 0 &&
            price.finalMillimes > price.roundedMillimes && (
              <div className="flex items-center justify-between text-xs text-amber-600 dark:text-amber-400">
                <span>Montant minimum appliqué</span>
                <span className="font-semibold tabular-nums">
                  {formatMillimes(minimumAmountMillimes)}
                </span>
              </div>
            )}
        </div>

        <div className="mt-4 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-5 text-center text-white shadow-lg shadow-indigo-600/25">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-100">
            Montant à payer (arrondi 0,500 DT)
          </span>
          <div className="mt-1 text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">
            {formatMillimes(price.finalMillimes)}
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Annuler
          </button>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => submitCheckout(true)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 dark:hover:bg-indigo-900/70"
            >
              <Printer className="h-4 w-4" />
              <span>Confirmer &amp; Reçu</span>
            </button>
            <button
              type="submit"
              autoFocus
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white shadow-md shadow-emerald-600/25 transition hover:bg-emerald-500 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            >
              <Check className="h-4 w-4" />
              <span>Confirmer</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
