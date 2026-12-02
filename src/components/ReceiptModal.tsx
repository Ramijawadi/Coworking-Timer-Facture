import { Printer, X } from 'lucide-react';
import { useEffect } from 'react';
import { formatMillimes } from '../lib/pricing';
import {
  formatDateFr,
  formatDurationMinutes,
  formatTime24h,
  getDurationMinutes,
} from '../lib/time';
import type { Session } from '../types';

type ReceiptModalProps = {
  session: Session | null;
  coworkingName: string;
  onClose: () => void;
};

export function ReceiptModal({
  session,
  coworkingName,
  onClose,
}: ReceiptModalProps) {
  useEffect(() => {
    if (!session) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [session, onClose]);

  if (!session) {
    return null;
  }

  const endAt = session.endAt ?? session.startAt;
  const durationMinutes = getDurationMinutes(session.startAt, endAt);
  const displayName = session.clientName?.trim() || 'Client sans nom';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-fade-up">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="receipt-dialog-title"
            className="text-base font-bold text-slate-900 dark:text-white"
          >
            Reçu de paiement
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le reçu"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          id="printable-receipt"
          className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-slate-900 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100"
        >
          <div className="border-b border-dashed border-slate-300 pb-3 text-center dark:border-slate-700">
            <h3 className="text-lg font-extrabold tracking-tight">
              {coworkingName}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Reçu de session • {formatDateFr(endAt)}
            </p>
          </div>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">Client</dt>
              <dd className="font-semibold">{displayName}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">Entrée</dt>
              <dd className="font-medium tabular-nums">
                {formatDateFr(session.startAt)} {formatTime24h(session.startAt)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">Sortie</dt>
              <dd className="font-medium tabular-nums">
                {formatDateFr(endAt)} {formatTime24h(endAt)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">Durée</dt>
              <dd className="font-semibold tabular-nums">
                {formatDurationMinutes(durationMinutes)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">
                Tarif horaire
              </dt>
              <dd className="font-medium tabular-nums">
                {formatMillimes(session.hourlyRateMillimes)}/h
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">
                Montant brut
              </dt>
              <dd className="font-medium tabular-nums">
                {formatMillimes(session.rawMillimes ?? 0)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 border-t border-dashed border-slate-300 pt-3 dark:border-slate-700">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-bold uppercase tracking-wide">
                Total payé
              </span>
              <span className="text-2xl font-extrabold tabular-nums">
                {formatMillimes(session.finalMillimes ?? 0)}
              </span>
            </div>
            <p className="mt-3 text-center text-[11px] text-slate-500 dark:text-slate-400">
              Merci pour votre visite !
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Fermer
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
          >
            <Printer className="h-4 w-4" />
            <span>Imprimer</span>
          </button>
        </div>
      </div>
    </div>
  );
}
