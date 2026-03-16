'use client';

import { useState } from 'react';
import { usePlannerStore } from '@/lib/store';
import { ActivityType, Goal } from '@/lib/types';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  Plus,
  Trash2,
  Palette,
  Target,
  RotateCcw,
  CalendarDays,
} from 'lucide-react';

interface SettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsSheet({ open, onOpenChange }: SettingsSheetProps) {
  const activityTypes = usePlannerStore((s) => s.activityTypes);
  const goals = usePlannerStore((s) => s.goals);
  const addActivityType = usePlannerStore((s) => s.addActivityType);
  const updateActivityType = usePlannerStore((s) => s.updateActivityType);
  const deleteActivityType = usePlannerStore((s) => s.deleteActivityType);
  const addGoal = usePlannerStore((s) => s.addGoal);
  const updateGoal = usePlannerStore((s) => s.updateGoal);
  const deleteGoal = usePlannerStore((s) => s.deleteGoal);
  const loadDefaultSchedule = usePlannerStore((s) => s.loadDefaultSchedule);

  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeColor, setNewTypeColor] = useState('#6366f1');
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDeadline, setNewGoalDeadline] = useState('');
  const [newGoalColor, setNewGoalColor] = useState('#3b82f6');

  const handleAddType = () => {
    if (!newTypeName.trim()) return;
    addActivityType({ name: newTypeName, color: newTypeColor });
    setNewTypeName('');
  };

  const handleAddGoal = () => {
    if (!newGoalTitle.trim() || !newGoalDeadline) return;
    addGoal({ title: newGoalTitle, deadline: newGoalDeadline, color: newGoalColor });
    setNewGoalTitle('');
    setNewGoalDeadline('');
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[450px]">
        <SheetHeader>
          <SheetTitle>Configuración</SheetTitle>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] pr-4 mt-6">
          {/* Activity Types */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-bold">Tipos de Actividad</h3>
            </div>

            <div className="space-y-2">
              {activityTypes.map((type) => (
                <div
                  key={type.id}
                  className="flex items-center gap-2 p-2 rounded-lg border border-border hover:bg-muted/30"
                >
                  <input
                    type="color"
                    value={type.color}
                    onChange={(e) => updateActivityType(type.id, { color: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <Input
                    value={type.name}
                    onChange={(e) => updateActivityType(type.id, { name: e.target.value })}
                    className="h-8 text-sm flex-1"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={() => deleteActivityType(type.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Add new type */}
            <div className="flex gap-2">
              <input
                type="color"
                value={newTypeColor}
                onChange={(e) => setNewTypeColor(e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent shrink-0"
              />
              <Input
                placeholder="Nuevo tipo..."
                value={newTypeName}
                onChange={(e) => setNewTypeName(e.target.value)}
                className="h-8 text-sm"
                onKeyDown={(e) => e.key === 'Enter' && handleAddType()}
              />
              <Button size="sm" onClick={handleAddType} disabled={!newTypeName.trim()} className="h-8 px-3">
                <Plus className="w-3.5 h-3.5" />
              </Button>
            </div>
          </section>

          <Separator className="my-6" />

          {/* Goals */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-bold">Metas / Objetivos</h3>
            </div>

            <div className="space-y-2">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className="flex items-center gap-2 p-2 rounded-lg border border-border hover:bg-muted/30"
                >
                  <input
                    type="color"
                    value={goal.color}
                    onChange={(e) => updateGoal(goal.id, { color: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <div className="flex-1 space-y-1">
                    <Input
                      value={goal.title}
                      onChange={(e) => updateGoal(goal.id, { title: e.target.value })}
                      className="h-7 text-xs"
                    />
                    <Input
                      type="date"
                      value={goal.deadline}
                      onChange={(e) => updateGoal(goal.id, { deadline: e.target.value })}
                      className="h-7 text-xs"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={() => deleteGoal(goal.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Add new goal */}
            <div className="space-y-2 p-3 bg-muted/20 rounded-lg">
              <div className="flex gap-2">
                <input
                  type="color"
                  value={newGoalColor}
                  onChange={(e) => setNewGoalColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent shrink-0"
                />
                <Input
                  placeholder="Nueva meta..."
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  className="h-8 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={newGoalDeadline}
                  onChange={(e) => setNewGoalDeadline(e.target.value)}
                  className="h-8 text-sm"
                />
                <Button size="sm" onClick={handleAddGoal} disabled={!newGoalTitle.trim() || !newGoalDeadline} className="h-8 px-3">
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </section>

          <Separator className="my-6" />

          {/* Reset */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-bold">Rutina</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Regenerar los bloques de tiempo usando los días de oficina/casa actuales.
            </p>
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => {
                loadDefaultSchedule();
                onOpenChange(false);
              }}
            >
              <RotateCcw className="w-4 h-4" />
              Recargar Rutina por Defecto
            </Button>
          </section>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
