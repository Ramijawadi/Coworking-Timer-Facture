import { Info, Save, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { dtToMillimes, millimesToDt } from '../lib/pricing';
import type { Settings } from '../types';

type SettingsModalProps = {
  isOpen: boolean;
  settings: Settings;
  onClose: () => void;
  onSave: (nextSettings: Settings) => void;
};

export function SettingsModal({
  isOpen,
  settings,
  onClose,
  onSave,
}: SettingsModalProps) {
  const [coworkingName, setCoworkingName] = useState(settings.coworkingName);
  const [hourlyRateInput, setHourlyRateInput] = useState(() =>
    millimesToDt(settings.hourlyRateMillimes).toFixed(3)
  );
  const [minimumInput, setMinimumInput] = useState(() =>
    millimesToDt(settings.minimumAmountMillimes).toFixed(3)
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCoworkingName(settings.coworkingName);
      setHourlyRateInput(millimesToDt(settings.hourlyRateMillimes).toFixed(3));
      setMinimumInput(millimesToDt(settings.minimumAmountMillimes).toFixed(3));
      setError(null);
    }
  }, [isOpen, settings]);

  useEffect(() => {
    if (!isOpen) {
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
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsedRate = Number(hourlyRateInput.replace(',', '.'));
    const parsedMinimum = Number(minimumInput.replace(',', '.'));

    if (!Number.isFinite(parsedRate) || parsedRate <= 0) {
      setError('Veuillez saisir un prix par heure supérieur à 0.');
      return;
    }

    if (!Number.isFinite(parsedMinimum) || parsedMinimum < 0) {
      setError('Le montant minimum ne peut pas être négatif.');
      return;
    }

    onSave({
      coworkingName: coworkingName.trim() || 'Espace Coworking',
      hourlyRateMillimes: dtToMillimes(parsedRate),
      minimumAmountMillimes: dtToMillimes(parsedMinimum),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-fade-up sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="settings-modal-title"
              className="text-xl font-bold text-slate-900 dark:text-white"
            >
              Paramètres
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Tarification et informations de votre espace
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les paramètres"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="settings-coworking-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
            >
              Nom du coworking (optionnel)
            </label>
            <input
              id="settings-coworking-name"
              type="text"
              value={coworkingName}
              onChange={(e) => setCoworkingName(e.target.value)}
              placeholder="Ex. Hive Tunis"
              maxLength={60}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950/60 dark:text-white dark:focus:border-indigo-400"
            />
          </div>

          <div>
            <label
              htmlFor="settings-hourly-rate"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
            >
              Prix par heure (DT)
            </label>
            <div className="relative">
              <input
                id="settings-hourly-rate"
                type="number"
                step="0.001"
                min="0.001"
                required
                value={hourlyRateInput}
                onChange={(e) => setHourlyRateInput(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-3.5 pr-14 text-lg font-bold text-slate-900 tabular-nums focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950/60 dark:text-white dark:focus:border-indigo-400"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                DT / h
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-minimum-amount"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
            >
              Montant minimum (DT) — optionnel
            </label>
            <div className="relative">
              <input
                id="settings-minimum-amount"
                type="number"
                step="0.500"
                min="0"
                value={minimumInput}
                onChange={(e) => setMinimumInput(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-3.5 pr-12 text-base font-semibold text-slate-900 tabular-nums focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950/60 dark:text-white dark:focus:border-indigo-400"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                DT
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Appliqué après l&apos;arrondi à 0,500 DT (laisser 0 pour désactiver).
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-indigo-200/70 bg-indigo-50/60 p-3.5 text-xs text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span>
              La modification du tarif horaire ne change pas le montant des
              sessions déjà démarrées ou clôturées.
            </span>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600 dark:bg-rose-950/60 dark:text-rose-300"
            >
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-500"
          >
            <Save className="h-4 w-4" />
            <span>Enregistrer</span>
          </button>
        </div>
      </form>
    </div>
  );
}
