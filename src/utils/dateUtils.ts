export function formatDateBR(isoDate: string): string {
  if (!isoDate) return 'Sem prazo';
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

export function formatShortDateBR(isoDate: string): string {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  const months = [
    'jan',
    'fev',
    'mar',
    'abr',
    'mai',
    'jun',
    'jul',
    'ago',
    'set',
    'out',
    'nov',
    'dez',
  ];
  const mIdx = Math.max(0, Math.min(11, parseInt(month, 10) - 1));
  return `${day} ${months[mIdx]}`;
}

export function formatDateTimeBR(isoDateTime: string): string {
  const d = new Date(isoDateTime);
  if (Number.isNaN(d.getTime())) return isoDateTime;
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export interface DueDateUrgency {
  state: 'overdue' | 'soon' | 'normal' | 'completed';
  label: string;
  daysDiff: number;
}

export function getDueDateUrgency(isoDate: string, isFinalized: boolean): DueDateUrgency {
  if (!isoDate) {
    return { state: 'normal', label: 'Sem prazo', daysDiff: 999 };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(y, (m || 1) - 1, d || 1);
  target.setHours(0, 0, 0, 0);

  const diffMs = target.getTime() - today.getTime();
  const daysDiff = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (isFinalized) {
    return {
      state: 'completed',
      label: formatShortDateBR(isoDate),
      daysDiff,
    };
  }

  if (daysDiff < 0) {
    return {
      state: 'overdue',
      label: `Vencido (${Math.abs(daysDiff)}d)`,
      daysDiff,
    };
  }
  if (daysDiff === 0) {
    return {
      state: 'overdue',
      label: 'Entrega hoje',
      daysDiff: 0,
    };
  }
  if (daysDiff <= 4) {
    return {
      state: 'soon',
      label: `${formatShortDateBR(isoDate)} (${daysDiff}d)`,
      daysDiff,
    };
  }
  return {
    state: 'normal',
    label: formatShortDateBR(isoDate),
    daysDiff,
  };
}

export function getRelativeIsoDate(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
