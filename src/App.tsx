import { Coffee } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActiveSessionCard } from './components/ActiveSessionCard';
import { CheckoutDialog } from './components/CheckoutDialog';
import { Header, type AppTab } from './components/Header';
import { HistoryTable } from './components/HistoryTable';
import { KpiCards } from './components/KpiCards';
import { ReceiptModal } from './components/ReceiptModal';
import { SettingsModal } from './components/SettingsModal';
import { StartSessionForm } from './components/StartSessionForm';
import { ToastContainer } from './components/Toast';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useNow } from './hooks/useNow';
import { formatMillimes } from './lib/pricing';
import {
  loadSessions,
  loadSettings,
  readThemeStorage,
  STORAGE_KEYS,
  writeThemeStorage,
} from './lib/storage';
import { isSameLocalDay } from './lib/time';
import type { Session, Settings, ThemeMode, ToastItem } from './types';

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getInitialTheme(): ThemeMode {
  const saved = readThemeStorage();
  if (saved) {
    return saved;
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export function App() {
  const now = useNow(1000);

  const [settings, setSettings] = useLocalStorage<Settings>(
    STORAGE_KEYS.SETTINGS,
    loadSettings
  );
  const [activeSessions, setActiveSessions] = useLocalStorage<Session[]>(
    STORAGE_KEYS.ACTIVE_SESSIONS,
    () => loadSessions(STORAGE_KEYS.ACTIVE_SESSIONS)
  );
  const [historySessions, setHistorySessions] = useLocalStorage<Session[]>(
    STORAGE_KEYS.HISTORY,
    () => loadSessions(STORAGE_KEYS.HISTORY)
  );

  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [activeTab, setActiveTab] = useState<AppTab>('sessions');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [checkoutTarget, setCheckoutTarget] = useState<Session | null>(null);
  const [receiptSession, setReceiptSession] = useState<Session | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    writeThemeStorage(theme);
  }, [theme]);

  const pushToast = useCallback(
    (message: string, type: ToastItem['type'] = 'success') => {
      const id = createId();
      setToasts((prev) => [...prev, { id, type, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleStartSession = ({
    clientName,
    startAt,
  }: {
    clientName?: string;
    startAt: Date;
  }) => {
    const newSession: Session = {
      id: createId(),
      clientName,
      startAt: startAt.toISOString(),
      hourlyRateMillimes: settings.hourlyRateMillimes,
      status: 'active',
    };

    setActiveSessions((prev) => [newSession, ...prev]);
    const label = clientName ? `Session démarrée pour ${clientName}` : 'Nouvelle session démarrée';
    pushToast(label, 'success');
  };

  const handleConfirmCheckout = ({
    sessionId,
    endAt,
    rawMillimes,
    finalMillimes,
    printReceipt,
  }: {
    sessionId: string;
    endAt: Date;
    rawMillimes: number;
    finalMillimes: number;
    printReceipt?: boolean;
  }) => {
    const target = activeSessions.find((s) => s.id === sessionId);
    if (!target) {
      setCheckoutTarget(null);
      return;
    }

    const closedSession: Session = {
      ...target,
      endAt: endAt.toISOString(),
      rawMillimes,
      finalMillimes,
      status: 'closed',
    };

    setActiveSessions((prev) => prev.filter((s) => s.id !== sessionId));
    setHistorySessions((prev) => [closedSession, ...prev]);
    setCheckoutTarget(null);

    if (printReceipt) {
      setReceiptSession(closedSession);
    }

    const namePart = closedSession.clientName
      ? `${closedSession.clientName} — `
      : '';
    pushToast(
      `Session terminée (${namePart}${formatMillimes(finalMillimes)})`,
      'success'
    );
  };

  const handleDeleteHistorySession = (sessionId: string) => {
    setHistorySessions((prev) => prev.filter((s) => s.id !== sessionId));
    pushToast("Session supprimée de l'historique", 'info');
  };

  const handleSaveSettings = (nextSettings: Settings) => {
    setSettings(nextSettings);
    pushToast(
      `Paramètres enregistrés (${formatMillimes(nextSettings.hourlyRateMillimes)}/h)`,
      'success'
    );
  };

  const { todayRevenueMillimes, todaySessionsCount } = useMemo(() => {
    let revenue = 0;
    let count = 0;
    for (const session of historySessions) {
      const refIso = session.endAt ?? session.startAt;
      if (isSameLocalDay(refIso, now)) {
        count += 1;
        revenue += session.finalMillimes ?? 0;
      }
    }
    return { todayRevenueMillimes: revenue, todaySessionsCount: count };
  }, [historySessions, now]);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-50/70 via-slate-50 to-slate-100 text-slate-900 dark:from-indigo-950/25 dark:via-slate-950 dark:to-slate-950 dark:text-slate-100">
      <Header
        coworkingName={settings.coworkingName}
        hourlyRateMillimes={settings.hourlyRateMillimes}
        now={now}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        activeCount={activeSessions.length}
        historyCount={historySessions.length}
        onOpenSettings={() => setIsSettingsOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <KpiCards
          activeCount={activeSessions.length}
          todayRevenueMillimes={todayRevenueMillimes}
          todaySessionsCount={todaySessionsCount}
        />

        {activeTab === 'sessions' ? (
          <div className="space-y-6">
            <StartSessionForm
              now={now}
              hourlyRateMillimes={settings.hourlyRateMillimes}
              onStartSession={handleStartSession}
            />

            <section aria-labelledby="active-sessions-heading">
              <div className="mb-3.5 flex items-center justify-between">
                <h2
                  id="active-sessions-heading"
                  className="text-base font-bold text-slate-900 dark:text-white sm:text-lg"
                >
                  Sessions en cours
                </h2>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {activeSessions.length === 0
                    ? 'Aucune présence active'
                    : `${activeSessions.length} ${
                        activeSessions.length === 1
                          ? 'session active'
                          : 'sessions actives'
                      }`}
                </span>
              </div>

              {activeSessions.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/90 bg-white/60 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900/50">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-400">
                    <Coffee className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-800 dark:text-slate-100">
                    Aucune session en cours
                  </h3>
                  <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                    Cliquez sur <span className="font-semibold">Démarrer</span>{' '}
                    ci-dessus dès qu&apos;un client s&apos;installe dans
                    l&apos;espace.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {activeSessions.map((session) => (
                    <ActiveSessionCard
                      key={session.id}
                      session={session}
                      now={now}
                      minimumAmountMillimes={settings.minimumAmountMillimes}
                      onRequestCheckout={setCheckoutTarget}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          <HistoryTable
            sessions={historySessions}
            onDeleteSession={handleDeleteHistorySession}
            onOpenReceipt={setReceiptSession}
            onNotifyExport={(count) =>
              pushToast(
                `${count} ${count <= 1 ? 'session exportée' : 'sessions exportées'} en CSV`,
                'success'
              )
            }
          />
        )}
      </main>

      <CheckoutDialog
        session={checkoutTarget}
        minimumAmountMillimes={settings.minimumAmountMillimes}
        onCancel={() => setCheckoutTarget(null)}
        onConfirm={handleConfirmCheckout}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
      />

      <ReceiptModal
        session={receiptSession}
        coworkingName={settings.coworkingName}
        onClose={() => setReceiptSession(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
