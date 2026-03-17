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

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const HOURS = Array.from({ length: 24 }, (_, i) => i); // 0:00 to 23:00

export const DEFAULT_ACTIVITY_TYPES: ActivityType[] = [
  { id: 'work', name: 'Work', color: '#64748b' },
  { id: 'focus', name: 'Focus', color: '#6366f1' },
  { id: 'routine', name: 'Routine', color: '#10b981' },
  { id: 'meeting', name: 'Meeting', color: '#a855f7' },
  { id: 'movable', name: 'Movable', color: '#f59e0b' },
  { id: 'neutral', name: 'Neutral', color: '#94a3b8' },
  { id: 'sleep', name: 'Sleep', color: '#7795afff' },
  { id: 'breakfast', name: 'Breakfast', color: '#fb923c' },
];
