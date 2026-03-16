export interface ActivityType {
  id: string;
  name: string;
  color: string; // Tailwind bg class or hex color
  icon?: string;
}

export interface TimeBlock {
  id: string;
  day: number; // 0=Monday, 6=Sunday
  start: number; // Decimal hour (e.g., 8.5 = 8:30 AM)
  duration: number; // In hours (e.g., 1.5 = 1h30m)
  title: string;
  typeId: string; // References ActivityType.id
  isFixed: boolean; // Cannot be moved/deleted
  recurrence: RecurrenceRule | null;
}

export interface RecurrenceRule {
  frequency: 'WEEKLY' | 'DAILY';
  days: number[]; // 0-6 for days of the week the event recurs
  until?: string; // ISO date string, optional end date
}

export interface Goal {
  id: string;
  title: string;
  deadline: string; // ISO date string
  icon?: string;
  color: string;
}

export interface DayMode {
  day: number; // 0=Monday, 6=Sunday
  mode: 'office' | 'home';
}

export type ExportFormat = 'ics' | 'gcal-link';

export const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'] as const;
export const DAYS_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const HOURS = Array.from({ length: 20 }, (_, i) => i + 6); // 6:00 AM to 1:00 AM next day

export const DEFAULT_ACTIVITY_TYPES: ActivityType[] = [
  { id: 'work', name: 'Trabajo', color: '#64748b' },
  { id: 'focus', name: 'Enfoque', color: '#6366f1' },
  { id: 'routine', name: 'Rutina', color: '#10b981' },
  { id: 'meeting', name: 'Reunión', color: '#a855f7' },
  { id: 'movable', name: 'Movible', color: '#f59e0b' },
  { id: 'neutral', name: 'Neutral', color: '#94a3b8' },
  { id: 'sleep', name: 'Descanso', color: '#1e293b' },
];
