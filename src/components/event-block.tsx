'use client';

import { usePlannerStore } from '@/lib/store';
import { TimeBlock } from '@/lib/types';
import { formatTime, formatDuration } from '@/lib/export-utils';
import { Clock, GripVertical, Trash2, Pencil } from 'lucide-react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

interface EventBlockProps {
  block: TimeBlock;
  pixelsPerHour: number;
  startHour: number;
  onEdit: (block: TimeBlock) => void;
}

export function EventBlock({ block, pixelsPerHour, startHour, onEdit }: EventBlockProps) {
  const activityTypes = usePlannerStore((s) => s.activityTypes);
  const deleteTimeBlock = usePlannerStore((s) => s.deleteTimeBlock);

  const actType = activityTypes.find((t) => t.id === block.typeId);
  const color = actType?.color || '#94a3b8';

  const top = (block.start - startHour) * pixelsPerHour;
  const height = block.duration * pixelsPerHour;

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: block.id,
    data: { block },
    disabled: block.isFixed,
  });

  const style: React.CSSProperties = {
    top: `${top}px`,
    height: `${Math.max(height, 20)}px`,
    backgroundColor: color + (block.typeId === 'sleep' ? '' : '18'),
    borderColor: color + '60',
    color: block.typeId === 'sleep' ? '#e2e8f0' : color,
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      className="absolute left-1 right-1 rounded-lg border px-2 py-1 overflow-hidden transition-shadow hover:shadow-md group cursor-grab active:cursor-grabbing"
      style={style}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start justify-between gap-1">
        <div className="flex-1 min-w-0">
          <p
            className="text-[10px] font-bold uppercase tracking-tight truncate leading-tight"
            style={{ color: block.typeId === 'sleep' ? '#e2e8f0' : color }}
          >
            {block.title}
          </p>
          {height > 35 && (
            <div className="flex items-center gap-1 mt-0.5 opacity-70">
              <Clock className="w-2.5 h-2.5" />
              <span className="text-[9px] font-semibold">
                {formatTime(block.start)} · {formatDuration(block.duration)}
              </span>
            </div>
          )}
        </div>

        {!block.isFixed && (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(block);
              }}
              className="p-0.5 rounded hover:bg-black/10"
              onPointerDown={(e) => e.stopPropagation()}
            >
              <Pencil className="w-2.5 h-2.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteTimeBlock(block.id);
              }}
              className="p-0.5 rounded hover:bg-black/10"
              onPointerDown={(e) => e.stopPropagation()}
            >
              <Trash2 className="w-2.5 h-2.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
