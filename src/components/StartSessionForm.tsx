import { Clock, Play, RotateCcw, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatMillimes } from '../lib/pricing';
import { formatTime24h, parseTimeHHmm, resolveStartDateFromTimeInput } from '../lib/time';

type StartSessionFormProps = {
  now: Date;
  hourlyRateMillimes: number;
  onStartSession: (payload: { clientName?: string; startAt: Date }) => void;
};

export function StartSessionForm({
  now,
  hourlyRateMillimes,
  onStartSession,
}: StartSessionFormProps) {
  const [clientName, setClientName] = useState('');
  const [useNow, setUseNow] = useState(true);
  const [manualTime, setManualTime] = useState(() => formatTime24h(now));

  const displayedTime = useNow ? formatTime24h(now) : manualTime;

  const handleTimeChange = (value: string) => {
    setUseNow(false);
    setManualTime(value);
  };

  const handleResetToNow = () => {
    setUseNow(true);
    setManualTime(formatTime24h(new Date()));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const currentNow = new Date();
    let startAt = currentNow;

    if (!useNow) {
      if (!parseTimeHHmm(manualTime)) {
        return;
      }
      startAt = resolveStartDateFromTimeInput(manualTime, currentNow);
    }

    const trimmedName = clientName.trim();
    onStartSession({
      clientName: trimmedName || undefined,
      startAt,
    });

    setClientName('');
    setUseNow(true);
    setManualTime(formatTime24h(currentNow));
  };

  return (
    <section
      aria-labelledby="start-session-heading"
      className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-soft backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/80 dark:shadow-soft-dark sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="start-session-heading"
            className="text-base font-bold text-slate-900 dark:text-white sm:text-lg"
          >
            Nouvelle arrivée
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Enregistrez un client en un clic • Tarif appliqué :{' '}
            <span className="font-semibold text-indigo-600 tabular-nums dark:text-indigo-400">
              {formatMillimes(hourlyRateMillimes)}/h
            </span>
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end"
      >
        <div className="md:col-span-6">
          <label
            htmlFor="client-name-input"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            Client (optionnel)
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="client-name-input"
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Nom du client (ex. Amine, Sarah...)"
              maxLength={80}
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-950"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="start-time-input"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
            >
              Heure d&apos;arrivée
            </label>
            {useNow ? (
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                Maintenant
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResetToNow}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/60"
              >
                <RotateCcw className="h-3 w-3" />
                Maintenant
              </button>
            )}
          </div>
          <div className="relative">
            <Clock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="start-time-input"
              type="time"
              required
              value={displayedTime}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 text-sm font-semibold text-slate-900 tabular-nums focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950/60 dark:text-white dark:focus:border-indigo-400 dark:focus:bg-slate-950"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-base font-semibold text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-500 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-indigo-500/50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Démarrer</span>
          </button>
        </div>
      </form>
    </section>
  );
}
