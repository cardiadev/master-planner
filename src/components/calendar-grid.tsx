'use client';

import { useState } from 'react';
import { usePlannerStore } from '@/lib/store';
import { TimeBlock, DAYS, HOURS } from '@/lib/types';
import { EventBlock } from './event-block';
import { EventFormDialog } from './event-form-dialog';
import { Building2, Home, Plus } from 'lucide-react';
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  DragStartEvent,
} from '@dnd-kit/core';
import { useDroppable } from '@dnd-kit/core';

const PIXELS_PER_HOUR = 72;
const START_HOUR = 6;

function DayColumn({ dayIndex, children }: { dayIndex: number; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `day-${dayIndex}`,
    data: { dayIndex },
  });

  return (
    <div
      ref={setNodeRef}
      className={`relative h-full border-r border-border last:border-0 transition-colors ${
        isOver ? 'bg-primary/5' : ''
      }`}
    >
      {HOURS.map((hour) => (
        <div
          key={hour}
          className="border-b border-border/30"
          style={{ height: `${PIXELS_PER_HOUR}px` }}
        />
      ))}
      {children}
    </div>
  );
}

export function CalendarGrid() {
  const timeBlocks = usePlannerStore((s) => s.timeBlocks);
  const officeDays = usePlannerStore((s) => s.officeDays);
  const toggleOfficeDay = usePlannerStore((s) => s.toggleOfficeDay);
  const moveTimeBlock = usePlannerStore((s) => s.moveTimeBlock);
  const loadDefaultSchedule = usePlannerStore((s) => s.loadDefaultSchedule);

  const [editingBlock, setEditingBlock] = useState<TimeBlock | null>(null);
  const [addingForDay, setAddingForDay] = useState<number | null>(null);
  const [activeBlock, setActiveBlock] = useState<TimeBlock | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const block = event.active.data.current?.block as TimeBlock | undefined;
    if (block) setActiveBlock(block);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveBlock(null);
    const { active, over, delta } = event;

    if (!over) return;

    const block = active.data.current?.block as TimeBlock | undefined;
    if (!block) return;

    // Calculate new day from drop target
    const dropData = over.data.current;
    let newDay = block.day;
    if (dropData?.dayIndex !== undefined) {
      newDay = dropData.dayIndex;
    }

    // Calculate new start time from vertical delta
    const deltaHours = delta.y / PIXELS_PER_HOUR;
    let newStart = block.start + deltaHours;

    // Snap to 15-minute increments
    newStart = Math.round(newStart * 4) / 4;

    // Clamp within bounds
    newStart = Math.max(START_HOUR, Math.min(25.75, newStart));

    moveTimeBlock(block.id, newDay, newStart);
  };

  // Load defaults if empty
  if (timeBlocks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-muted-foreground text-sm">No hay bloques de tiempo configurados.</p>
        <button
          onClick={loadDefaultSchedule}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold text-sm hover:opacity-90 transition-opacity"
        >
          Cargar Rutina por Defecto
        </button>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="bg-card rounded-2xl shadow-xl border border-border overflow-hidden">
        {/* Day Headers */}
        <div className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-border bg-muted/30">
          <div className="p-3 flex items-center justify-center border-r border-border">
            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
              Hora
            </span>
          </div>
          {DAYS.map((day, i) => {
            const today = new Date();
            const jsDay = today.getDay();
            const isToday = (jsDay === 0 ? 6 : jsDay - 1) === i;

            return (
              <div
                key={day}
                className={`p-3 border-r border-border last:border-0 flex flex-col items-center gap-1.5 ${
                  isToday ? 'bg-primary/5' : ''
                }`}
              >
                <span
                  className={`text-[10px] font-bold uppercase tracking-widest ${
                    isToday ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  {day}
                </span>
                {i < 5 && (
                  <button
                    onClick={() => toggleOfficeDay(i)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-bold transition-all border ${
                      officeDays.includes(i)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-muted-foreground border-border hover:border-primary/50'
                    }`}
                  >
                    {officeDays.includes(i) ? (
                      <Building2 className="w-3 h-3" />
                    ) : (
                      <Home className="w-3 h-3" />
                    )}
                    {officeDays.includes(i) ? 'OFICINA' : 'HOME'}
                  </button>
                )}
                {i >= 5 && (
                  <span className="text-[9px] font-bold text-primary/60 uppercase">
                    {i === 6 ? 'Reset' : 'Deep Work'}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Calendar Body */}
        <div className="relative grid grid-cols-[80px_repeat(7,1fr)]">
          {/* Time Labels */}
          <div className="bg-card border-r border-border sticky left-0 z-10">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="border-b border-border/30 flex items-start justify-center pt-1"
                style={{ height: `${PIXELS_PER_HOUR}px` }}
              >
                <span className="text-[10px] font-semibold text-muted-foreground">
                  {hour > 24 ? hour - 24 : hour}:00
                </span>
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {DAYS.map((_, dayIndex) => (
            <DayColumn key={dayIndex} dayIndex={dayIndex}>
              {/* Add button */}
              <button
                onClick={() => setAddingForDay(dayIndex)}
                className="absolute top-1 right-1 z-20 p-0.5 rounded-md border border-border bg-card opacity-0 hover:opacity-100 transition-opacity shadow-sm"
              >
                <Plus className="w-3 h-3 text-muted-foreground" />
              </button>

              {timeBlocks
                .filter((b) => b.day === dayIndex)
                .map((block) => (
                  <EventBlock
                    key={block.id}
                    block={block}
                    pixelsPerHour={PIXELS_PER_HOUR}
                    startHour={START_HOUR}
                    onEdit={setEditingBlock}
                  />
                ))}
            </DayColumn>
          ))}
        </div>
      </div>

      {/* Edit Dialog */}
      {editingBlock && (
        <EventFormDialog
          block={editingBlock}
          open={!!editingBlock}
          onOpenChange={(open) => !open && setEditingBlock(null)}
        />
      )}

      {/* Add Dialog */}
      {addingForDay !== null && (
        <EventFormDialog
          day={addingForDay}
          open={addingForDay !== null}
          onOpenChange={(open) => !open && setAddingForDay(null)}
        />
      )}
    </DndContext>
  );
}
