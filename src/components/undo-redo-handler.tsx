'use client';

import { useEffect } from 'react';
import { usePlannerStore } from '@/lib/store';
import { toast } from 'sonner';

export function UndoRedoHandler() {
  const undo = usePlannerStore((s) => s.undo);
  const redo = usePlannerStore((s) => s.redo);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Allow default behavior if user is typing in an input/textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        (document.activeElement as HTMLElement)?.isContentEditable
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          redo();
          toast.info('Rehecho', { duration: 1500, position: 'bottom-right' });
        } else {
          e.preventDefault();
          undo();
          toast.info('Deshecho', { duration: 1500, position: 'bottom-right' });
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        toast.info('Rehecho', { duration: 1500, position: 'bottom-right' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  return null;
}
