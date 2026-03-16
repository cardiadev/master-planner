'use client';

import { useState } from 'react';
import { usePlannerStore } from '@/lib/store';
import { TimeBlock, DAYS } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';

interface EventFormDialogProps {
  block?: TimeBlock;
  day?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EventFormDialog({ block, day, open, onOpenChange }: EventFormDialogProps) {
  const activityTypes = usePlannerStore((s) => s.activityTypes);
  const addTimeBlock = usePlannerStore((s) => s.addTimeBlock);
  const updateTimeBlock = usePlannerStore((s) => s.updateTimeBlock);

  const isEditing = !!block;

  const [title, setTitle] = useState(block?.title || '');
  const [selectedDay, setSelectedDay] = useState(block?.day ?? day ?? 0);
  const [startHour, setStartHour] = useState(block?.start ?? 8);
  const [duration, setDuration] = useState(block?.duration ?? 1);
  const [typeId, setTypeId] = useState(block?.typeId || activityTypes[0]?.id || 'work');
  const [isFixed, setIsFixed] = useState(block?.isFixed ?? false);
  const [hasRecurrence, setHasRecurrence] = useState(!!block?.recurrence);
  const [recurrenceDays, setRecurrenceDays] = useState<number[]>(
    block?.recurrence?.days || [block?.day ?? day ?? 0]
  );


  const handleSave = () => {
    const data: Omit<TimeBlock, 'id'> = {
      title,
      day: selectedDay,
      start: startHour,
      duration,
      typeId,
      isFixed,
      recurrence: hasRecurrence
        ? { frequency: 'WEEKLY', days: recurrenceDays }
        : null,
    };

    if (isEditing && block) {
      updateTimeBlock(block.id, data);
    } else {
      addTimeBlock(data);
    }
    onOpenChange(false);
  };

  const toggleRecurrenceDay = (d: number) => {
    setRecurrenceDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  };

  // Generate time options (every 15 min from 6:00 to 25:00)
  const timeOptions: { value: number; label: string }[] = [];
  for (let h = 6; h <= 25; h += 0.25) {
    const normalH = h >= 24 ? h - 24 : h;
    const hh = Math.floor(normalH);
    const mm = Math.round((normalH - hh) * 60);
    timeOptions.push({
      value: h,
      label: `${hh.toString().padStart(2, '0')}:${mm.toString().padStart(2, '0')}`,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Bloque' : 'Nuevo Bloque de Tiempo'}</DialogTitle>
          <DialogDescription className="sr-only">
            {isEditing ? 'Editar un bloque de tiempo existente' : 'Crear un nuevo bloque de tiempo en el calendario'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* Title */}
          <div className="grid gap-2">
            <Label htmlFor="title">Título</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nombre de la actividad" />
          </div>

          {/* Day */}
          <div className="grid gap-2">
            <Label>Día</Label>
            <Select value={selectedDay.toString()} onValueChange={(v) => setSelectedDay(parseInt(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {DAYS.map((d, i) => (
                  <SelectItem key={i} value={i.toString()}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Start Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Hora Inicio</Label>
              <Select value={startHour.toString()} onValueChange={(v) => setStartHour(parseFloat(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-60">
                  {timeOptions.map((t) => (
                    <SelectItem key={t.value} value={t.value.toString()}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Duration */}
            <div className="grid gap-2">
              <Label>Duración (hrs)</Label>
              <Input
                type="number"
                step="0.25"
                min="0.25"
                max="12"
                value={duration}
                onChange={(e) => setDuration(parseFloat(e.target.value) || 0.25)}
              />
            </div>
          </div>

          {/* Activity Type */}
          <div className="grid gap-2">
            <Label>Tipo de Actividad</Label>
            <Select value={typeId} onValueChange={setTypeId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {activityTypes.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full border"
                        style={{ backgroundColor: t.color }}
                      />
                      {t.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Fixed toggle */}
          <div className="flex items-center justify-between">
            <Label htmlFor="fixed">Bloque fijo (no se puede mover)</Label>
            <Switch id="fixed" checked={isFixed} onCheckedChange={setIsFixed} />
          </div>

          {/* Recurrence */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="recurrence">Repetir semanalmente</Label>
              <Switch id="recurrence" checked={hasRecurrence} onCheckedChange={setHasRecurrence} />
            </div>

            {hasRecurrence && (
              <div className="flex flex-wrap gap-2 pt-1">
                {DAYS.map((d, i) => (
                  <label
                    key={i}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                      recurrenceDays.includes(i)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-muted-foreground border-border hover:border-primary/50'
                    }`}
                  >
                    <Checkbox
                      checked={recurrenceDays.includes(i)}
                      onCheckedChange={() => toggleRecurrenceDay(i)}
                      className="hidden"
                    />
                    {d.slice(0, 3)}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={!title.trim()}>
            {isEditing ? 'Guardar' : 'Crear'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
