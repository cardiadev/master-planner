import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { ActivityType, TimeBlock, Goal, DEFAULT_ACTIVITY_TYPES } from './types';

interface PlannerState {
  // Data
  activityTypes: ActivityType[];
  timeBlocks: TimeBlock[];
  goals: Goal[];
  officeDays: number[]; // days marked as office (0=Mon...4=Fri)

  // Actions - Activity Types
  addActivityType: (type: Omit<ActivityType, 'id'>) => void;
  updateActivityType: (id: string, updates: Partial<ActivityType>) => void;
  deleteActivityType: (id: string) => void;

  // Actions - Time Blocks
  addTimeBlock: (block: Omit<TimeBlock, 'id'>) => void;
  updateTimeBlock: (id: string, updates: Partial<TimeBlock>) => void;
  deleteTimeBlock: (id: string) => void;
  moveTimeBlock: (id: string, newDay: number, newStart: number) => void;
  resizeTimeBlock: (id: string, newDuration: number) => void;

  // Actions - Goals
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;

  // Actions - Preferences
  toggleOfficeDay: (day: number) => void;
  setOfficeDays: (days: number[]) => void;

  // Actions - Bulk
  loadDefaultSchedule: () => void;
}

function generateDefaultSchedule(officeDays: number[]): TimeBlock[] {
  const blocks: TimeBlock[] = [];

  for (let day = 0; day < 5; day++) {
    const isOffice = officeDays.includes(day);

    if (isOffice) {
      blocks.push(
        { id: uuidv4(), day, start: 6, duration: 1, title: 'Levantarse / Baño', typeId: 'routine', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 7, duration: 1, title: 'Traslado Oficina', typeId: 'neutral', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 8, duration: 1.5, title: 'Inicio Trabajo', typeId: 'work', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 9.5, duration: 0.5, title: 'Desayuno Ofi', typeId: 'routine', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 10, duration: 3.5, title: 'Trabajo', typeId: 'work', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 13.5, duration: 1, title: 'Comida Ofi', typeId: 'routine', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 14.5, duration: 2.5, title: 'Trabajo', typeId: 'work', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 17, duration: 1, title: 'Traslado a Casa', typeId: 'neutral', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 18, duration: 1.5, title: 'Cena / Relax', typeId: 'routine', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 19.5, duration: 2, title: 'ENFOQUE: Tesis / AWS', typeId: 'focus', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 21.5, duration: 1.5, title: 'Viento a favor', typeId: 'neutral', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 23, duration: 1, title: '💤 Descanso (7h)', typeId: 'sleep', isFixed: true, recurrence: null },
      );
    } else {
      blocks.push(
        { id: uuidv4(), day, start: 8, duration: 0.5, title: 'Levantarse (Desayuno)', typeId: 'routine', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 8.5, duration: 2, title: 'Trabajo', typeId: 'work', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 10.5, duration: 0.75, title: 'BLOQUE MOVIBLE 1', typeId: 'movable', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 11.25, duration: 1.75, title: 'Trabajo', typeId: 'work', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 13, duration: 1, title: 'Comida', typeId: 'routine', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 14, duration: 1.5, title: 'Trabajo', typeId: 'work', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 15.5, duration: 0.75, title: 'BLOQUE MOVIBLE 2', typeId: 'movable', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 16.25, duration: 0.75, title: 'Trabajo', typeId: 'work', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 17, duration: 2.5, title: 'Relax / Personal', typeId: 'neutral', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 19.5, duration: 1, title: 'Cena', typeId: 'routine', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 20.5, duration: 2.5, title: 'ENFOQUE: Tesis / AWS', typeId: 'focus', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 23, duration: 2, title: 'Desconexión', typeId: 'neutral', isFixed: false, recurrence: null },
        { id: uuidv4(), day, start: 25, duration: 1, title: '💤 Descanso (7h)', typeId: 'sleep', isFixed: true, recurrence: null },
      );
    }

    // Fixed meetings
    if (day === 0) blocks.push({ id: uuidv4(), day, start: 13, duration: 0.75, title: 'AIR Meeting', typeId: 'meeting', isFixed: true, recurrence: null });
    if (day === 3) blocks.push({ id: uuidv4(), day, start: 16.5, duration: 1, title: 'TrustPod', typeId: 'meeting', isFixed: true, recurrence: null });
  }

  // Weekend
  blocks.push(
    { id: uuidv4(), day: 5, start: 8, duration: 4, title: 'DEEP WORK: Tesis MTI', typeId: 'focus', isFixed: false, recurrence: null },
    { id: uuidv4(), day: 5, start: 14, duration: 5, title: 'Recreación Obligatoria', typeId: 'neutral', isFixed: false, recurrence: null },
    { id: uuidv4(), day: 6, start: 10, duration: 2, title: 'Reset Total', typeId: 'routine', isFixed: false, recurrence: null },
  );

  return blocks;
}

export const usePlannerStore = create<PlannerState>()(
  persist(
    (set, get) => ({
      activityTypes: DEFAULT_ACTIVITY_TYPES,
      timeBlocks: [],
      goals: [
        { id: uuidv4(), title: 'Tesis MTI', deadline: '2025-05-31', icon: 'BookOpen', color: '#3b82f6' },
        { id: uuidv4(), title: 'AWS SAA', deadline: '2025-06-15', icon: 'Cloud', color: '#f97316' },
      ],
      officeDays: [1, 3], // Tuesday and Thursday

      addActivityType: (type) =>
        set((state) => ({
          activityTypes: [...state.activityTypes, { ...type, id: uuidv4() }],
        })),

      updateActivityType: (id, updates) =>
        set((state) => ({
          activityTypes: state.activityTypes.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),

      deleteActivityType: (id) =>
        set((state) => ({
          activityTypes: state.activityTypes.filter((t) => t.id !== id),
        })),

      addTimeBlock: (block) =>
        set((state) => ({
          timeBlocks: [...state.timeBlocks, { ...block, id: uuidv4() }],
        })),

      updateTimeBlock: (id, updates) =>
        set((state) => ({
          timeBlocks: state.timeBlocks.map((b) => (b.id === id ? { ...b, ...updates } : b)),
        })),

      deleteTimeBlock: (id) =>
        set((state) => ({
          timeBlocks: state.timeBlocks.filter((b) => b.id !== id),
        })),

      moveTimeBlock: (id, newDay, newStart) =>
        set((state) => ({
          timeBlocks: state.timeBlocks.map((b) =>
            b.id === id ? { ...b, day: newDay, start: newStart } : b
          ),
        })),

      resizeTimeBlock: (id, newDuration) =>
        set((state) => ({
          timeBlocks: state.timeBlocks.map((b) =>
            b.id === id ? { ...b, duration: Math.max(0.25, newDuration) } : b
          ),
        })),

      addGoal: (goal) =>
        set((state) => ({
          goals: [...state.goals, { ...goal, id: uuidv4() }],
        })),

      updateGoal: (id, updates) =>
        set((state) => ({
          goals: state.goals.map((g) => (g.id === id ? { ...g, ...updates } : g)),
        })),

      deleteGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
        })),

      toggleOfficeDay: (day) =>
        set((state) => ({
          officeDays: state.officeDays.includes(day)
            ? state.officeDays.filter((d) => d !== day)
            : [...state.officeDays, day],
        })),

      setOfficeDays: (days) => set({ officeDays: days }),

      loadDefaultSchedule: () => {
        const { officeDays } = get();
        set({ timeBlocks: generateDefaultSchedule(officeDays) });
      },
    }),
    {
      name: 'master-planner-storage',
    }
  )
);
