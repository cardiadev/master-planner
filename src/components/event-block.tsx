'use client';

import { usePlannerStore } from '@/lib/store';
import { TimeBlock } from '@/lib/types';
import { formatTime, formatDuration } from '@/lib/export-utils';
import { Clock, Trash2, Pencil } from 'lucide-react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { toast } from 'sonner';

interface EventBlockProps {
  block: TimeBlock;
  pixelsPerHour: number;
  startHour: number;
  topOffset?: number;
  onEdit: (block: TimeBlock) => void;
  isContinuation?: boolean;
  visualStart?: number;
  visualDuration?: number;
  columnIndex?: number;
  totalColumns?: number;
}

export function EventBlock({ 
  block, 
  pixelsPerHour, 
  startHour, 
  topOffset = 0, 
  onEdit, 
  isContinuation, 
  visualStart, 
  visualDuration,
  columnIndex = 0,
  totalColumns = 1
}: EventBlockProps) {
  const activityTypes = usePlannerStore((s) => s.activityTypes);
  const deleteTimeBlock = usePlannerStore((s) => s.deleteTimeBlock);

  const actType = activityTypes.find((t) => t.id === block.typeId);
  const color = actType?.color || '#94a3b8';

  const actualStart = visualStart ?? block.start;
  const actualDuration = visualDuration ?? block.duration;

  const top = topOffset + (actualStart - startHour) * pixelsPerHour;

  const { attributes: dragAttr, listeners: dragListeners, setNodeRef: dragRef, transform: dragTransform, isDragging } = useDraggable({
    id: isContinuation ? `${block.id}-cont` : block.id,
    data: { block, isDrag: true },
    disabled: block.isFixed || isContinuation,
  });

  const { attributes: resizeAttr, listeners: resizeListeners, setNodeRef: resizeRef, transform: resizeTransform, isDragging: isResizing } = useDraggable({
    id: `resize-${isContinuation ? `${block.id}-cont` : block.id}`,
    data: { block, isResize: true },
    disabled: block.isFixed || isContinuation,
  });

  const extraHeight = isResizing && resizeTransform ? resizeTransform.y : 0;
  const height = actualDuration * pixelsPerHour + extraHeight;

  const style: React.CSSProperties = {
    top: `${top}px`,
    height: `${Math.max(height, 24)}px`,
    left: `${(columnIndex / totalColumns) * 100}%`,
    width: `${(1 / totalColumns) * 100}%`,
    backgroundColor: block.typeId === 'sleep' ? color : color + '12',
    backdropFilter: block.typeId === 'sleep' ? 'none' : 'blur(4px)',
    borderColor: color + '40',
    color: block.typeId === 'sleep' ? '#ffffff' : color,
    transform: isDragging && dragTransform ? CSS.Translate.toString(dragTransform) : undefined,
    opacity: isDragging || isResizing ? 0.6 : 1,
    zIndex: isDragging || isResizing ? 50 : 1,
  };

  return (
    <div
      ref={dragRef}
      className={`absolute py-1 px-1 rounded-xl border overflow-hidden transition-all group ${block.isFixed || isContinuation ? '' : 'hover:shadow-lg hover:scale-[1.02] cursor-grab active:cursor-grabbing shadow-sm'}`}
      style={{ 
        ...style, 
        paddingLeft: totalColumns > 1 ? '4px' : (actualDuration < 0.5 ? '8px' : '12px'),
        paddingRight: totalColumns > 1 ? '4px' : (actualDuration < 0.5 ? '8px' : '12px'),
        paddingTop: actualDuration < 0.5 ? '2px' : '6px',
        paddingBottom: actualDuration < 0.5 ? '2px' : '6px',
      }}
      {...dragAttr}
      {...dragListeners}
    >
      <div className="flex items-start justify-between gap-2 h-full relative">
        <div className="flex-1 min-w-0 flex flex-col justify-start h-full pt-0.5">
          <p
            className="text-[11px] font-bold uppercase tracking-wide truncate leading-tight"
          >
            {block.title}
          </p>
          {height > 45 && (
            <div className={`flex items-center gap-1.5 mt-1 transition-opacity ${block.typeId === 'sleep' ? 'opacity-90' : 'opacity-60'}`}>
              <Clock className="w-2.5 h-2.5" />
              <span className="text-[9px] font-bold tracking-tight">
                {isContinuation ? '(Continúa)' : `${formatTime(actualStart)} · ${formatDuration(actualDuration)}`}
              </span>
            </div>
          )}
        </div>

        {!block.isFixed && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all z-10">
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
                toast.success(`"${block.title}" eliminado`, {
                  description: 'Usa Cmd+Z para deshacer.',
                });
              }}
              className={`p-1 rounded-lg transition-colors ${block.typeId === 'sleep' ? 'hover:bg-white/20' : 'hover:bg-destructive/10 hover:text-destructive'}`}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Resize Handle */}
      {!block.isFixed && !isContinuation && (
        <div
          ref={resizeRef}
          {...resizeAttr}
          {...resizeListeners}
          className="absolute bottom-0 left-0 right-0 h-3 cursor-ns-resize flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-background/10 hover:bg-background/30"
          style={{ cursor: 'ns-resize' }}
          onPointerDown={(e) => {
            e.stopPropagation();
            if (resizeListeners && resizeListeners.onPointerDown) {
              resizeListeners.onPointerDown(e as unknown as React.PointerEvent);
            }
          }}
        >
          <div className="w-8 h-1 rounded-full bg-foreground/30 shadow-[0_1px_2px_rgba(0,0,0,0.1)] transition-colors group-hover:bg-foreground/50" />
        </div>
      )}
    </div>
  );
}

