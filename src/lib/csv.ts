import type { Session } from '../types';
import { formatMillimes } from './pricing';
import {
  formatDateFr,
  formatDurationMinutes,
  formatTime24h,
  getDurationMinutes,
} from './time';

function escapeCsvCell(value: string): string {
  const needsQuotes = /[;"\n\r,]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

/**
 * Builds a French-Excel friendly CSV string (semicolon separator, UTF-8 BOM)
 * from closed coworking sessions.
 */
export function buildSessionsCsv(sessions: Session[]): string {
  const headers = [
    'Date',
    'Client',
    'Entrée',
    'Sortie',
    'Durée',
    'Tarif horaire',
    'Montant brut',
    'Montant final',
  ];

  const rows = sessions.map((session) => {
    const endAt = session.endAt ?? session.startAt;
    const durationMinutes = getDurationMinutes(session.startAt, endAt);
    const rawMillimes = session.rawMillimes ?? 0;
    const finalMillimes = session.finalMillimes ?? 0;

    return [
      formatDateFr(session.startAt),
      session.clientName?.trim() || 'Client sans nom',
      formatTime24h(session.startAt),
      formatTime24h(endAt),
      formatDurationMinutes(durationMinutes),
      formatMillimes(session.hourlyRateMillimes),
      formatMillimes(rawMillimes),
      formatMillimes(finalMillimes),
    ]
      .map(escapeCsvCell)
      .join(';');
  });

  return '\uFEFF' + [headers.map(escapeCsvCell).join(';'), ...rows].join('\r\n');
}

export function downloadSessionsCsv(
  sessions: Session[],
  filename = `historique-coworking-${new Date().toISOString().slice(0, 10)}.csv`
): void {
  const csvContent = buildSessionsCsv(sessions);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
