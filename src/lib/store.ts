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
  
  // Routine Templates
  officeRoutine: TimeBlock[];
  homeRoutine: TimeBlock[];

  // Undo / Redo State (Not persisted)
  past: TimeBlock[][];
  future: TimeBlock[][];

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

  // Actions - Undo / Redo
  undo: () => void;
  redo: () => void;

  // Actions - Goals
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;

  // Actions - Preferences & Routines
  toggleOfficeDay: (day: number) => void;
  setOfficeDays: (days: number[]) => void;
  updateOfficeRoutine: (blocks: TimeBlock[]) => void;
  updateHomeRoutine: (blocks: TimeBlock[]) => void;
  applyRoutineToDay: (day: number, isOffice: boolean) => void;

  // Actions - Bulk
  loadDefaultSchedule: () => void;
  importData: (data: string) => void;
  exportData: () => void;
}

const DEFAULT_OFFICE_ROUTINE: TimeBlock[] = [
  { id: 'o-1', day: 0, start: 6, duration: 1, title: 'Levantarse / Baño', typeId: 'routine', isFixed: false, recurrence: null },
  { id: 'o-2', day: 0, start: 7, duration: 1, title: 'Traslado Oficina', typeId: 'neutral', isFixed: false, recurrence: null },
  { id: 'o-3', day: 0, start: 8, duration: 1.5, title: 'Inicio Trabajo', typeId: 'work', isFixed: false, recurrence: null },
  { id: 'o-4', day: 0, start: 9.5, duration: 0.5, title: 'Desayuno Ofi', typeId: 'routine', isFixed: false, recurrence: null },
  { id: 'o-5', day: 0, start: 10, duration: 3.5, title: 'Trabajo', typeId: 'work', isFixed: false, recurrence: null },
  { id: 'o-6', day: 0, start: 13.5, duration: 1, title: 'Comida Ofi', typeId: 'routine', isFixed: false, recurrence: null },
  { id: 'o-7', day: 0, start: 14.5, duration: 2.5, title: 'Trabajo', typeId: 'work', isFixed: false, recurrence: null },
  { id: 'o-8', day: 0, start: 17, duration: 1, title: 'Traslado a Casa', typeId: 'neutral', isFixed: false, recurrence: null },
  { id: 'o-9', day: 0, start: 18, duration: 1.5, title: 'Cena / Relax', typeId: 'routine', isFixed: false, recurrence: null },
  { id: 'o-10', day: 0, start: 19.5, duration: 2, title: 'ENFOQUE: Tesis / AWS', typeId: 'focus', isFixed: false, recurrence: null },
  { id: 'o-11', day: 0, start: 21.5, duration: 1.5, title: 'Viento a favor', typeId: 'neutral', isFixed: false, recurrence: null },
  { id: 'o-12', day: 0, start: 23, duration: 7, title: '💤 Descanso (7h)', typeId: 'sleep', isFixed: true, recurrence: null },
];

const DEFAULT_HOME_ROUTINE: TimeBlock[] = [
  { id: 'h-1', day: 0, start: 7.5, duration: 0.5, title: 'Levantarse', typeId: 'routine', isFixed: false, recurrence: null },
  { id: 'h-2', day: 0, start: 8, duration: 2, title: 'Trabajo', typeId: 'work', isFixed: false, recurrence: null },
  { id: 'h-breakfast', day: 0, start: 10, duration: 0.5, title: 'Desayuno en Casa', typeId: 'breakfast', isFixed: false, recurrence: null },
  { id: 'h-3', day: 0, start: 10.5, duration: 0.75, title: 'BLOQUE MOVIBLE 1', typeId: 'movable', isFixed: false, recurrence: null },
  { id: 'h-4', day: 0, start: 11.25, duration: 1.75, title: 'Trabajo', typeId: 'work', isFixed: false, recurrence: null },
  { id: 'h-5', day: 0, start: 13, duration: 1, title: 'Comida', typeId: 'routine', isFixed: false, recurrence: null },
  { id: 'h-6', day: 0, start: 14, duration: 1.5, title: 'Trabajo', typeId: 'work', isFixed: false, recurrence: null },
  { id: 'h-7', day: 0, start: 15.5, duration: 0.75, title: 'BLOQUE MOVIBLE 2', typeId: 'movable', isFixed: false, recurrence: null },
  { id: 'h-8', day: 0, start: 16.25, duration: 0.75, title: 'Trabajo', typeId: 'work', isFixed: false, recurrence: null },
  { id: 'h-9', day: 0, start: 17, duration: 2.5, title: 'Relax / Personal', typeId: 'neutral', isFixed: false, recurrence: null },
  { id: 'h-10', day: 0, start: 19.5, duration: 1, title: 'Cena', typeId: 'routine', isFixed: false, recurrence: null },
  { id: 'h-11', day: 0, start: 20.5, duration: 2.5, title: 'ENFOQUE: Tesis / AWS', typeId: 'focus', isFixed: false, recurrence: null },
  { id: 'h-13', day: 0, start: 23, duration: 7, title: '💤 Descanso (7h)', typeId: 'sleep', isFixed: true, recurrence: null },
];

function applyHistory(state: PlannerState, newBlocks: TimeBlock[]) {
  const newPast = [...state.past, state.timeBlocks].slice(-10);
  return { timeBlocks: newBlocks, past: newPast, future: [] };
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
      officeRoutine: DEFAULT_OFFICE_ROUTINE,
      homeRoutine: DEFAULT_HOME_ROUTINE,
      past: [],
      future: [],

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
        set((state) => applyHistory(state, [...state.timeBlocks, { ...block, id: uuidv4() }])),

      updateTimeBlock: (id, updates) =>
        set((state) => applyHistory(state, state.timeBlocks.map((b) => (b.id === id ? { ...b, ...updates } : b)))),

      deleteTimeBlock: (id) =>
        set((state) => applyHistory(state, state.timeBlocks.filter((b) => b.id !== id))),

      moveTimeBlock: (id, newDay, newStart) =>
        set((state) => applyHistory(state, state.timeBlocks.map((b) =>
          b.id === id ? { ...b, day: newDay, start: newStart } : b
        ))),

      resizeTimeBlock: (id, newDuration) =>
        set((state) => applyHistory(state, state.timeBlocks.map((b) =>
          b.id === id ? { ...b, duration: Math.max(0.25, newDuration) } : b
        ))),

      undo: () =>
        set((state) => {
          if (state.past.length === 0) return state;
          const previous = state.past[state.past.length - 1];
          const newPast = state.past.slice(0, -1);
          return {
            past: newPast,
            timeBlocks: previous,
            future: [state.timeBlocks, ...state.future],
          };
        }),

      redo: () =>
        set((state) => {
          if (state.future.length === 0) return state;
          const next = state.future[0];
          const newFuture = state.future.slice(1);
          return {
            past: [...state.past, state.timeBlocks],
            timeBlocks: next,
            future: newFuture,
          };
        }),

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
        set((state) => {
          const isOffice = state.officeDays.includes(day);
          const newOfficeDays = isOffice
            ? state.officeDays.filter((d) => d !== day)
            : [...state.officeDays, day];
          
          return { officeDays: newOfficeDays };
        }),

      setOfficeDays: (days) => set({ officeDays: days }),

      updateOfficeRoutine: (blocks) => set({ officeRoutine: blocks }),
      updateHomeRoutine: (blocks) => set({ homeRoutine: blocks }),

      applyRoutineToDay: (day, isOffice) => 
        set((state) => {
          const routineToApply = isOffice ? state.officeRoutine : state.homeRoutine;
          
          // Remove non-fixed blocks for the target day
          const remainingBlocks = state.timeBlocks.filter(b => b.day !== day || b.isFixed);
          
          // Create new blocks for the day from the template
          const mappedBlocks = routineToApply.map(block => ({
            ...block,
            id: uuidv4(),
            day: day
          }));

          return applyHistory(state, [...remainingBlocks, ...mappedBlocks]);
        }),

      loadDefaultSchedule: () => {
        const state = get();
        const newBlocks: TimeBlock[] = [];

        // Weekdays
        for (let day = 0; day < 5; day++) {
          const isOffice = state.officeDays.includes(day);
          const routine = isOffice ? state.officeRoutine : state.homeRoutine;
          newBlocks.push(...routine.map(b => ({ ...b, id: uuidv4(), day })));

          // Fixed meetings
          if (day === 0) newBlocks.push({ id: uuidv4(), day, start: 13, duration: 0.75, title: 'AIR Meeting', typeId: 'meeting', isFixed: true, recurrence: null });
          if (day === 3) newBlocks.push({ id: uuidv4(), day, start: 16.5, duration: 1, title: 'TrustPod', typeId: 'meeting', isFixed: true, recurrence: null });
        }

        // Weekend (Hardcoded for now as user just asked for Home/Office)
        newBlocks.push(
          { id: uuidv4(), day: 5, start: 8, duration: 4, title: 'DEEP WORK: Tesis MTI', typeId: 'focus', isFixed: false, recurrence: null },
          { id: uuidv4(), day: 5, start: 14, duration: 5, title: 'Recreación Obligatoria', typeId: 'neutral', isFixed: false, recurrence: null },
          { id: uuidv4(), day: 6, start: 10, duration: 2, title: 'Reset Total', typeId: 'routine', isFixed: false, recurrence: null },
        );

        set((s) => applyHistory(s, newBlocks));
      },

      importData: (jsonStr: string) => {
        try {
          const data = JSON.parse(jsonStr);
          // Simple validation: check if it's an object and has some expected keys
          if (typeof data !== 'object' || !data) throw new Error('Invalid data format');
          
          set((state) => ({
            ...state,
            activityTypes: data.activityTypes || state.activityTypes,
            timeBlocks: data.timeBlocks || state.timeBlocks,
            goals: data.goals || state.goals,
            officeDays: data.officeDays || state.officeDays,
            officeRoutine: data.officeRoutine || state.officeRoutine,
            homeRoutine: data.homeRoutine || state.homeRoutine,
            past: [],
            future: [],
          }));
        } catch (error) {
          console.error('Import failed:', error);
          throw error;
        }
      },

      exportData: () => {
        const state = get();
        const exportObj = {
          activityTypes: state.activityTypes,
          timeBlocks: state.timeBlocks,
          goals: state.goals,
          officeDays: state.officeDays,
          officeRoutine: state.officeRoutine,
          homeRoutine: state.homeRoutine,
          exportedAt: new Date().toISOString(),
          version: '1.0',
        };

        const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `master-planner-export-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      },
    }),
    {
      name: 'master-planner-storage',
      // Don't persist undo/redo history
      partialize: (state) => Object.fromEntries(
        Object.entries(state).filter(([key]) => !['past', 'future'].includes(key))
      ),
    }
  )
);
