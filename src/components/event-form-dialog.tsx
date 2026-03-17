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
import { toast } from 'sonner';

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
      toast.success(`Bloque "${title}" actualizado`);
    } else {
      addTimeBlock(data);
      toast.success(`Bloque "${title}" creado`, {
        description: `${data.duration}h el ${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'][data.day]}`,
      });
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
      <DialogContent className="sm:max-w-md rounded-[2rem] border-border/50 shadow-2xl overflow-hidden p-0">
        <DialogHeader className="px-8 pt-8 pb-4 bg-muted/20 border-b border-border/50">
          <DialogTitle className="text-2xl font-bold tracking-tight">
            {isEditing ? 'Editar Bloque' : 'Nuevo Bloque de Tiempo'}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground/80 font-medium">
            Personaliza tu actividad y optimiza tu rutina diaria.
          </DialogDescription>
        </DialogHeader>

        <div className="px-8 py-6 space-y-6">
          {/* Title */}
          <div className="space-y-2.5">
            <Label htmlFor="title" className="text-[11px] font-bold uppercase tracking-[0.15em] ml-1">Título de la Actividad</Label>
            <Input 
              id="title" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="Ej. Deep Work, Deporte, Lectura..." 
              className="rounded-2xl border-border/50 bg-muted/20 focus:bg-background transition-colors h-12 text-sm font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            {/* Day */}
            <div className="space-y-2.5">
              <Label className="text-[11px] font-bold uppercase tracking-[0.15em] ml-1">Día Principal</Label>
              <Select value={selectedDay.toString()} onValueChange={(v) => setSelectedDay(parseInt(v))}>
                <SelectTrigger className="rounded-2xl border-border/50 bg-muted/20 h-11 text-sm font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {DAYS.map((d, i) => (
                    <SelectItem key={i} value={i.toString()} className="rounded-xl">{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Activity Type */}
            <div className="space-y-2.5">
              <Label className="text-[11px] font-bold uppercase tracking-[0.15em] ml-1">Categoría</Label>
              <Select value={typeId} onValueChange={setTypeId}>
                <SelectTrigger className="rounded-2xl border-border/50 bg-muted/20 h-11 text-sm font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {activityTypes.map((t) => (
                    <SelectItem key={t.id} value={t.id} className="rounded-xl">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-3.5 h-3.5 rounded-full border border-white/20"
                          style={{ backgroundColor: t.color }}
                        />
                        {t.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Start Time & Duration */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <Label className="text-[11px] font-bold uppercase tracking-[0.15em] ml-1">Hora Inicio</Label>
              <Select value={startHour.toString()} onValueChange={(v) => setStartHour(parseFloat(v))}>
                <SelectTrigger className="rounded-2xl border-border/50 bg-muted/20 h-11 text-sm font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-64 rounded-2xl">
                  {timeOptions.map((t) => (
                    <SelectItem key={t.value} value={t.value.toString()} className="rounded-xl">{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2.5">
              <Label className="text-[11px] font-bold uppercase tracking-[0.15em] ml-1">Duración (hrs)</Label>
              <Input
                type="number"
                step="0.25"
                min="0.25"
                max="12"
                value={duration}
                onChange={(e) => setDuration(parseFloat(e.target.value) || 0.25)}
                className="rounded-2xl border-border/50 bg-muted/20 h-11 text-sm font-bold"
              />
            </div>
          </div>

          <div className="space-y-6 pt-2">
            {/* Fixed toggle */}
            <div className="flex items-center justify-between bg-muted/20 p-4 rounded-2xl border border-border/50">
              <div className="space-y-0.5">
                <Label htmlFor="fixed" className="text-sm font-bold">Bloque Inamovible</Label>
                <p className="text-[10px] text-muted-foreground font-medium">Bloquea este tiempo para evitar cambios accidentales.</p>
              </div>
              <Switch id="fixed" checked={isFixed} onCheckedChange={setIsFixed} />
            </div>

            {/* Recurrence */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <Label htmlFor="recurrence" className="text-sm font-bold">Repetir semanalmente</Label>
                <Switch id="recurrence" checked={hasRecurrence} onCheckedChange={setHasRecurrence} />
              </div>

              {hasRecurrence && (
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {DAYS.map((d, i) => (
                    <label
                      key={i}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer shadow-sm ${
                        recurrenceDays.includes(i)
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-muted/30 text-muted-foreground border-border/50 hover:border-primary/30'
                      }`}
                    >
                      <Checkbox
                        checked={recurrenceDays.includes(i)}
                        onCheckedChange={() => toggleRecurrenceDay(i)}
                        className="hidden"
                      />
                      {d.slice(0, 3).toUpperCase()}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="px-8 pb-8 pt-2 gap-3 sm:justify-end">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl font-bold px-6">
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!title.trim()} className="rounded-xl font-bold px-10 shadow-lg shadow-primary/20">
            {isEditing ? 'Guardar Cambios' : 'Crear Bloque'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
