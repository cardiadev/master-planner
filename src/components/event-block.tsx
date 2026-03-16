'use client';

import { usePlannerStore } from '@/lib/store';
import { TimeBlock } from '@/lib/types';
import { formatTime, formatDuration } from '@/lib/export-utils';
import { Clock, Trash2, Pencil } from 'lucide-react';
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
    height: `${Math.max(height, 24)}px`,
    backgroundColor: block.typeId === 'sleep' ? color : color + '12',
    backdropFilter: block.typeId === 'sleep' ? 'none' : 'blur(4px)',
    borderColor: color + '40',
    color: block.typeId === 'sleep' ? '#ffffff' : color,
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 50 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      className="absolute left-1 right-1 rounded-xl border px-3 py-1.5 overflow-hidden transition-all hover:shadow-lg hover:scale-[1.02] group cursor-grab active:cursor-grabbing shadow-sm"
      style={style}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start justify-between gap-2 h-full">
        <div className="flex-1 min-w-0 flex flex-col justify-center h-full">
          <p
            className="text-[11px] font-black uppercase tracking-wide truncate leading-tight"
          >
            {block.title}
          </p>
          {height > 45 && (
            <div className={`flex items-center gap-1.5 mt-1 transition-opacity ${block.typeId === 'sleep' ? 'opacity-90' : 'opacity-60'}`}>
              <Clock className="w-2.5 h-2.5" />
              <span className="text-[9px] font-bold tracking-tight">
                {formatTime(block.start)} · {formatDuration(block.duration)}
              </span>
            </div>
          )}
        </div>

        {!block.isFixed && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(block);
              }}
              className={`p-1 rounded-lg transition-colors ${block.typeId === 'sleep' ? 'hover:bg-white/20' : 'hover:bg-primary/10'}`}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <Pencil className="w-3 h-3" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteTimeBlock(block.id);
              }}
              className={`p-1 rounded-lg transition-colors ${block.typeId === 'sleep' ? 'hover:bg-white/20' : 'hover:bg-destructive/10 hover:text-destructive'}`}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
