'use client';

import { useState } from 'react';
import { usePlannerStore } from '@/lib/store';
import { TimeBlock, DAYS, HOURS } from '@/lib/types';
import { EventBlock } from './event-block';
import { EventFormDialog } from './event-form-dialog';
import { Building2, Home, Plus, CalendarDays } from 'lucide-react';
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
} from '@dnd-kit/core';
import { useDroppable } from '@dnd-kit/core';

const PIXELS_PER_HOUR = 80;
const START_HOUR = 0;
const TOP_OFFSET = 20; // px padding before first hour row

interface VisualTimeBlock extends TimeBlock {
  visualStart: number;
  visualDuration: number;
  isContinuation: boolean;
  columnIndex?: number;
  totalColumns?: number;
}

function DayColumn({ dayIndex, children }: { dayIndex: number; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `day-${dayIndex}`,
    data: { dayIndex },
  });

  return (
    <div
      ref={setNodeRef}
      className={`relative border-r border-border/50 last:border-0 transition-colors ${
        isOver ? 'bg-primary/[0.03]' : ''
      }`}
      style={{ height: `${HOURS.length * PIXELS_PER_HOUR + TOP_OFFSET}px` }}
    >

      {/* Events */}
      <div className="absolute inset-0">
        {children}
      </div>
    </div>
  );
}

export function CalendarGrid() {
  const timeBlocks = usePlannerStore((s) => s.timeBlocks);
  const officeDays = usePlannerStore((s) => s.officeDays);
  const toggleOfficeDay = usePlannerStore((s) => s.toggleOfficeDay);
  const moveTimeBlock = usePlannerStore((s) => s.moveTimeBlock);
  const resizeTimeBlock = usePlannerStore((s) => s.resizeTimeBlock);
  const loadDefaultSchedule = usePlannerStore((s) => s.loadDefaultSchedule);

  const [editingBlock, setEditingBlock] = useState<TimeBlock | null>(null);
  const [addingForDay, setAddingForDay] = useState<number | null>(null);
  const [activeBlock, setActiveBlock] = useState<TimeBlock | null>(null);
  console.log('Active drag block:', activeBlock?.id); // Keep for debug or remove if strictly following no-unused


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

    const block = active.data.current?.block as TimeBlock | undefined;
    if (!block) return;

    if (active.data.current?.isResize) {
      // It's a resize operation
      const deltaHours = delta.y / PIXELS_PER_HOUR;
      let newDuration = block.duration + deltaHours;
      newDuration = Math.round(newDuration * 4) / 4; // Snap to 15-min increments
      resizeTimeBlock(block.id, newDuration);
      return;
    }

    if (!over) return;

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

    // Clamp within bounds (0 to 23.75)
    newStart = Math.max(START_HOUR, Math.min(23.75, newStart));

    moveTimeBlock(block.id, newDay, newStart);
  };

  // Load defaults if empty
  if (timeBlocks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-32 bg-card rounded-2xl border border-dashed border-border">
        <div className="bg-primary/10 p-4 rounded-full">
          <CalendarDays className="w-8 h-8 text-primary" />
        </div>
        <div className="text-center space-y-1">
          <p className="font-bold text-lg">Your calendar is empty</p>
          <p className="text-muted-foreground text-sm max-w-xs mx-auto">
            Start by loading a default optimized routine to begin planning.
          </p>
        </div>
        <button
          onClick={loadDefaultSchedule}
          className="px-8 py-3.5 bg-primary text-primary-foreground rounded-2xl font-bold text-sm hover:opacity-90 transition-all shadow-lg hover:translate-y-[-2px] active:translate-y-0"
        >
          Load Default Routine
        </button>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="p-4 md:p-8 w-full max-w-full h-full flex flex-col">
        <div className="bg-card rounded-[2rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border border-border/50 relative flex flex-col h-full overflow-hidden">
          {/* Day Headers */}
          <div className="grid grid-cols-[100px_repeat(7,1fr)] border-b border-border bg-muted/20 shrink-0 z-40">
            <div className="p-4 flex items-center justify-center border-r border-border/50 bg-background/50">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
              Hour
            </span>
          </div>
          {DAYS.map((day, i) => {
            const today = new Date();
            const jsDay = today.getDay();
            const isToday = (jsDay === 0 ? 6 : jsDay - 1) === i;

            return (
              <div
                key={day}
                className={`p-4 border-r border-border/50 last:border-0 flex flex-col items-center gap-3 transition-colors ${
                  isToday ? 'bg-primary/[0.03]' : ''
                }`}
              >
                <span
                  className={`text-[11px] font-bold uppercase tracking-[0.15em] ${
                    isToday ? 'text-primary' : 'text-muted-foreground/80'
                  }`}
                >
                  {day}
                </span>
                {i < 5 && (
                  <button
                    onClick={() => {
                      const isOffice = !officeDays.includes(i);
                      toggleOfficeDay(i);
                      usePlannerStore.getState().applyRoutineToDay(i, isOffice);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[9px] font-bold transition-all border shadow-sm ${
                      officeDays.includes(i)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-muted-foreground border-border hover:border-primary/30 hover:text-primary'
                    }`}
                  >
                    {officeDays.includes(i) ? (
                      <Building2 className="w-3.5 h-3.5" />
                    ) : (
                      <Home className="w-3.5 h-3.5" />
                    )}
                    {officeDays.includes(i) ? 'OFFICE' : 'HOME'}
                  </button>
                )}
                {i >= 5 && (
                  <div className="px-3 py-1.5 rounded-xl bg-muted/40 text-[9px] font-bold text-primary/70 uppercase tracking-wider border border-border/30">
                    {i === 6 ? 'Reset' : 'Deep Work'}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Calendar Body (Scrollable) */}
        <div className="relative flex-1 overflow-y-auto overflow-x-hidden pb-12">
          <div className="relative grid grid-cols-[100px_repeat(7,1fr)]">
            {/* Background Dashed Lines */}
            <div className="absolute top-0 right-0 bottom-0 left-[100px] pointer-events-none z-10">
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="absolute w-full flex"
                  style={{ top: `${TOP_OFFSET + hour * PIXELS_PER_HOUR}px` }}
                >
                  {DAYS.map((_, dayIndex) => {
                    const prevDayIndex = dayIndex === 0 ? 6 : dayIndex - 1;
                      const isCovered = timeBlocks.some((b) => {
                        if (b.duration < 1) return false;
                        // Direct block on this day
                        if (b.day === dayIndex && b.start <= hour && b.start + b.duration > hour) return true;
                        // Continuation of a block from the previous day that crosses midnight
                        if (b.day === prevDayIndex && b.start + b.duration > 24) {
                          const contDuration = b.duration - (24 - b.start);
                          if (hour < contDuration) return true;
                        }
                        return false;
                      });
                    return (
                      <div
                        key={dayIndex}
                        className="flex-1 border-t border-dashed border-border"
                        style={{ opacity: isCovered ? 0.5 : 0.8 }}
                      />
                    );
                  })}
                </div>
              ))}
              <div
                className="absolute w-full border-t border-solid border-border/60"
                style={{ top: `${TOP_OFFSET + HOURS.length * PIXELS_PER_HOUR}px` }}
              />
            </div>
            {/* Time Labels */}
            <div
              className="bg-card border-r border-border/50 sticky left-0 z-10 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)] relative"
              style={{ height: `${HOURS.length * PIXELS_PER_HOUR + TOP_OFFSET}px` }}
            >
              {/* spacer */}
              <div style={{ height: TOP_OFFSET }} />
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="flex flex-col items-center justify-center"
                  style={{ height: `${PIXELS_PER_HOUR}px` }}
                >
                  <span className="text-[11px] font-semibold text-foreground/80 leading-none">
                    {hour === 0 ? '12' : hour > 12 ? String(hour - 12) : String(hour)}:00
                  </span>
                  <span className="text-[8px] font-bold text-muted-foreground/50 uppercase mt-0.5">
                    {hour < 12 ? 'AM' : 'PM'}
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
                className="absolute top-2 right-2 z-20 p-1 rounded-lg border border-border bg-card opacity-0 group-hover:opacity-100 transition-all shadow-sm hover:bg-primary/5 hover:border-primary/30"
              >
                <Plus className="w-3.5 h-3.5 text-muted-foreground" />
              </button>

              {(() => {
                const dayBlocks = timeBlocks
                  .filter((b) => b.day === dayIndex || (b.day === (dayIndex === 0 ? 6 : dayIndex - 1) && b.start + b.duration > 24))
                  .map((block) => {
                    let isContinuation = false;
                    let visualStart = block.start;
                    let visualDuration = block.duration;
                    
                    if (block.day !== dayIndex) {
                      isContinuation = true;
                      if (block.start >= 24) {
                        visualStart = block.start - 24;
                        visualDuration = block.duration;
                      } else {
                        visualStart = 0;
                        visualDuration = block.duration - (24 - block.start);
                      }
                    } else {
                      if (block.start >= 24) return null;
                      if (block.start + block.duration > 24) visualDuration = 24 - block.start;
                    }
                    return { ...block, visualStart, visualDuration, isContinuation };
                  })
                  .filter(Boolean) as VisualTimeBlock[];

                // Sort by start time
                dayBlocks.sort((a, b) => a.visualStart - b.visualStart);

                // Group overlapping blocks into clusters
                let currentGroup: VisualTimeBlock[] = [];
                let groupMaxEnd = 0;
                const groupedBlocks: VisualTimeBlock[][] = [];
                
                dayBlocks.forEach(block => {
                  if (block.visualStart >= groupMaxEnd) {
                    if (currentGroup.length > 0) groupedBlocks.push(currentGroup);
                    currentGroup = [block];
                    groupMaxEnd = block.visualStart + block.visualDuration;
                  } else {
                    currentGroup.push(block);
                    groupMaxEnd = Math.max(groupMaxEnd, block.visualStart + block.visualDuration);
                  }
                });
                if (currentGroup.length > 0) groupedBlocks.push(currentGroup);

                // Assign columns within each group
                groupedBlocks.forEach(group => {
                  const groupColumns: VisualTimeBlock[][] = [];
                  group.forEach(block => {
                    let placed = false;
                    for (let i = 0; i < groupColumns.length; i++) {
                      const last = groupColumns[i][groupColumns[i].length - 1];
                      // Give 1 minute buffer to avoid sub-pixel overlap issues
                      if (block.visualStart >= last.visualStart + last.visualDuration - 0.01) {
                        groupColumns[i].push(block);
                        block.columnIndex = i;
                        placed = true;
                        break;
                      }
                    }
                    if (!placed) {
                      block.columnIndex = groupColumns.length;
                      groupColumns.push([block]);
                    }
                  });
                  group.forEach(block => {
                    block.totalColumns = groupColumns.length;
                  });
                });

                return dayBlocks.map((block) => (
                  <EventBlock
                    key={block.isContinuation ? `${block.id}-cont` : block.id}
                    block={block}
                    pixelsPerHour={PIXELS_PER_HOUR}
                    startHour={START_HOUR}
                    topOffset={TOP_OFFSET}
                    onEdit={setEditingBlock}
                    isContinuation={block.isContinuation}
                    visualStart={block.visualStart}
                    visualDuration={block.visualDuration}
                    columnIndex={block.columnIndex}
                    totalColumns={block.totalColumns}
                  />
                ));
              })()}
            </DayColumn>
          ))}
        </div>
        </div>
      </div>
      </div>

      {/* Edit Dialog */}
      {editingBlock && (
        <EventFormDialog
          block={editingBlock || undefined}
          open={!!editingBlock}
          onOpenChange={(open: boolean) => !open && setEditingBlock(null)}
        />
      )}

      {/* Add Dialog */}
      {addingForDay !== null && (
        <EventFormDialog
          day={addingForDay ?? undefined}
          open={addingForDay !== null}
          onOpenChange={(open: boolean) => !open && setAddingForDay(null)}
        />
      )}
    </DndContext>
  );
}
