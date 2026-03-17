'use client';

import { useState } from 'react';
import { usePlannerStore } from '@/lib/store';
import { TimeBlock } from '@/lib/types';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { v4 as uuidv4 } from 'uuid';
import {
  Plus,
  Trash2,
  Palette,
  Target,
  RotateCcw,
  CalendarDays,
  Briefcase,
  Home,
  CheckCircle2,
  Download,
  Upload,
  FileJson,
} from 'lucide-react';
import { toast } from 'sonner';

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
  const exportData = usePlannerStore((s) => s.exportData);
  const importData = usePlannerStore((s) => s.importData);

  const officeRoutine = usePlannerStore((s) => s.officeRoutine);
  const homeRoutine = usePlannerStore((s) => s.homeRoutine);
  const updateOfficeRoutine = usePlannerStore((s) => s.updateOfficeRoutine);
  const updateHomeRoutine = usePlannerStore((s) => s.updateHomeRoutine);

  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeColor, setNewTypeColor] = useState('#6366f1');
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDeadline, setNewGoalDeadline] = useState('');
  const [newGoalColor, setNewGoalColor] = useState('#3b82f6');

  const [routineTab, setRoutineTab] = useState<'office' | 'home'>('office');

  const handleAddRoutineBlock = () => {
    const routine = routineTab === 'office' ? officeRoutine : homeRoutine;
    const updateFn = routineTab === 'office' ? updateOfficeRoutine : updateHomeRoutine;
    const sorted = [...routine].sort((a, b) => a.start - b.start);
    const last = sorted.at(-1);
    const newStart = last ? last.start + last.duration : 0;
    updateFn([...routine, {
      id: uuidv4(),
      day: 0,
      start: newStart,
      duration: 1,
      title: 'New Block',
      typeId: activityTypes[0]?.id || 'neutral',
      isFixed: false,
      recurrence: null,
    }]);
  };

  const handleAddType = () => {
    if (!newTypeName.trim()) return;
    addActivityType({ name: newTypeName, color: newTypeColor });
    setNewTypeName('');
    toast.success(`Category "${newTypeName}" created`);
  };

  const handleAddGoal = () => {
    if (!newGoalTitle.trim() || !newGoalDeadline) return;
    addGoal({ title: newGoalTitle, deadline: newGoalDeadline, color: newGoalColor });
    toast.success(`Goal "${newGoalTitle}" added`, {
      description: `Deadline: ${new Date(newGoalDeadline).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}`,
    });
    setNewGoalTitle('');
    setNewGoalDeadline('');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        importData(content);
        toast.success('Data imported successfully');
        onOpenChange(false);
      } catch {
        toast.error('Failed to import data', {
          description: 'Please ensure the file is a valid JSON export.',
        });
      }
    };
    reader.readAsText(file);
    // Reset input value so same file can be imported again if needed
    e.target.value = '';
  };

  const renderRoutineEditor = (
    routine: TimeBlock[],
    updateFn: (blocks: TimeBlock[]) => void,
    thisType: 'office' | 'home',
  ) => {
    const otherRoutine = thisType === 'office' ? homeRoutine : officeRoutine;
    const updateOther = thisType === 'office' ? updateHomeRoutine : updateOfficeRoutine;

    const handleAssignmentChange = (block: TimeBlock, index: number, next: 'office' | 'home' | 'both') => {
      if (next === thisType) return;
      if (next === 'both') {
        // Add independent copy (new id) to the other routine
        updateOther([...otherRoutine, { ...block, id: uuidv4() }]);
      } else {
        // Move: remove from this, add independent copy to other
        updateFn(routine.filter((_, i) => i !== index));
        updateOther([...otherRoutine, { ...block, id: uuidv4() }]);
        setRoutineTab(next);
      }
    };

    return (
      <div className="space-y-3 mt-4">
        {[...routine].sort((a, b) => a.start - b.start).map((block, index) => (
          <div key={block.id || index} className="flex flex-col gap-2 p-3 rounded-xl border border-border/60 bg-card shadow-sm">
            <div className="flex items-center gap-2">
              <Input
                value={block.title}
                onChange={(e) => {
                  const newRoutine = [...routine];
                  newRoutine[index] = { ...block, title: e.target.value };
                  updateFn(newRoutine);
                }}
                className="h-8 text-[11px] font-bold"
                placeholder="Block title"
              />
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive transition-colors"
                onClick={() => updateFn(routine.filter((_, i) => i !== index))}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex flex-col gap-1 w-20">
                <span className="text-[9px] font-bold text-muted-foreground uppercase">Start (h)</span>
                <Input
                  type="number"
                  step="0.25"
                  value={block.start}
                  onChange={(e) => {
                    const newRoutine = [...routine];
                    newRoutine[index] = { ...block, start: Number(e.target.value) };
                    updateFn(newRoutine);
                  }}
                  className="h-7 text-[11px]"
                />
              </div>
              <div className="flex flex-col gap-1 w-20">
                <span className="text-[9px] font-bold text-muted-foreground uppercase">Dur. (h)</span>
                <Input
                  type="number"
                  step="0.25"
                  min="0.25"
                  value={block.duration}
                  onChange={(e) => {
                    const newRoutine = [...routine];
                    newRoutine[index] = { ...block, duration: Number(e.target.value) };
                    updateFn(newRoutine);
                  }}
                  className="h-7 text-[11px]"
                />
              </div>
              <div className="flex flex-col gap-1 flex-1">
                <span className="text-[9px] font-bold text-muted-foreground uppercase">Type</span>
                <select
                  value={block.typeId}
                  onChange={(e) => {
                    const newRoutine = [...routine];
                    newRoutine[index] = { ...block, typeId: e.target.value };
                    updateFn(newRoutine);
                  }}
                  className="h-7 w-full rounded-md border border-input bg-transparent px-2 py-0.5 text-[11px] shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {activityTypes.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-bold text-muted-foreground uppercase">Routine</span>
              <div className="flex gap-1">
                {(['office', 'home', 'both'] as const).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleAssignmentChange(block, index, opt)}
                    className={`flex-1 flex items-center justify-center gap-1 h-6 rounded-lg text-[9px] font-bold transition-all border ${
                      opt === thisType
                        ? 'bg-foreground text-background border-foreground'
                        : 'bg-transparent text-muted-foreground border-border hover:border-foreground/40'
                    }`}
                  >
                    {opt === 'office' && <Briefcase className="w-2.5 h-2.5" />}
                    {opt === 'home' && <Home className="w-2.5 h-2.5" />}
                    {opt === 'office' ? 'Office' : opt === 'home' ? 'Home' : 'Both'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[500px] flex flex-col p-6">
        <SheetHeader className="mb-4">
          <SheetTitle className="text-2xl font-bold tracking-tight text-primary">Settings</SheetTitle>
        </SheetHeader>

        <Tabs defaultValue="general" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="w-full grid grid-cols-2 rounded-xl h-10 bg-muted/50 p-1">
            <TabsTrigger value="general" className="rounded-lg text-xs font-bold data-[state=active]:bg-foreground data-[state=active]:text-background data-[state=active]:shadow-xl transition-all">General</TabsTrigger>
            <TabsTrigger value="routines" className="rounded-lg text-xs font-bold data-[state=active]:bg-foreground data-[state=active]:text-background data-[state=active]:shadow-xl transition-all">Routines</TabsTrigger>
          </TabsList>

          <div className="flex-1 mt-4 overflow-y-auto pr-2 pb-10">
            <TabsContent value="general" className="space-y-8 mt-0 outline-none pb-8">
              
              {/* Activity Types */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <Palette className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Categories</h3>
                </div>

                <div className="space-y-2">
                  {activityTypes.map((type) => (
                    <div
                      key={type.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl border border-border/50 bg-card hover:bg-muted/10 transition-colors shadow-sm group"
                    >
                      <input
                        type="color"
                        value={type.color}
                        onChange={(e) => updateActivityType(type.id, { color: e.target.value })}
                        className="w-6 h-6 rounded-full cursor-pointer border-0 bg-transparent shrink-0 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
                      />
                      <Input
                        value={type.name}
                        onChange={(e) => updateActivityType(type.id, { name: e.target.value })}
                        className="h-8 text-xs font-bold flex-1 border-transparent hover:border-border focus:border-border transition-colors bg-transparent px-2"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => {
                          deleteActivityType(type.id);
                          toast.success('Category deleted');
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-destructive/70 hover:text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>

                {/* Add new type */}
                <div className="flex gap-2 p-2.5 rounded-xl border border-dashed border-border/60 bg-muted/5">
                  <input
                    type="color"
                    value={newTypeColor}
                    onChange={(e) => setNewTypeColor(e.target.value)}
                    className="w-6 h-6 mt-1 rounded-full cursor-pointer border-0 bg-transparent shrink-0"
                  />
                  <Input
                    placeholder="New category..."
                    value={newTypeName}
                    onChange={(e) => setNewTypeName(e.target.value)}
                    className="h-8 text-xs"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddType()}
                  />
                  <Button size="icon" onClick={handleAddType} disabled={!newTypeName.trim()} className="h-8 w-8 rounded-lg shrink-0">
                    <Plus className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </section>

              <Separator className="bg-border/40" />

              {/* Goals */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <Target className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Goals / Objectives</h3>
                </div>

                <div className="space-y-2">
                  {goals.map((goal) => (
                    <div
                      key={goal.id}
                      className="flex flex-col gap-2 p-3 rounded-xl border border-border/50 bg-card shadow-sm group"
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={goal.color}
                          onChange={(e) => updateGoal(goal.id, { color: e.target.value })}
                          className="w-6 h-6 rounded-full cursor-pointer border-0 bg-transparent shrink-0"
                        />
                        <div className="flex-1 flex gap-2">
                           <Input
                             value={goal.title}
                             onChange={(e) => updateGoal(goal.id, { title: e.target.value })}
                             className="h-8 text-xs font-bold"
                             placeholder="Goal title"
                           />
                           <Input
                             type="date"
                             value={goal.deadline}
                             onChange={(e) => updateGoal(goal.id, { deadline: e.target.value })}
                             className="h-8 text-xs w-[120px] shrink-0 font-mono"
                           />
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                          onClick={() => {
                            deleteGoal(goal.id);
                            toast.success('Goal deleted');
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add new goal */}
                <div className="space-y-2 p-3 bg-muted/10 rounded-xl border border-dashed border-border/60">
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={newGoalColor}
                      onChange={(e) => setNewGoalColor(e.target.value)}
                      className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent shrink-0"
                    />
                    <Input
                      placeholder="New goal to achieve..."
                      value={newGoalTitle}
                      onChange={(e) => setNewGoalTitle(e.target.value)}
                      className="h-8 text-xs flex-1"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Input
                      type="date"
                      value={newGoalDeadline}
                      onChange={(e) => setNewGoalDeadline(e.target.value)}
                      className="h-8 text-xs font-mono w-full"
                    />
                    <Button size="icon" onClick={handleAddGoal} disabled={!newGoalTitle.trim() || !newGoalDeadline} className="h-8 w-10 shrink-0 rounded-lg">
                      <Plus className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </section>

              <Separator className="bg-border/40" />

              {/* Data Management */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <FileJson className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Data Management</h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 rounded-xl h-12 font-bold gap-2 bg-muted/20 border-border/50 hover:bg-muted/30 transition-all"
                    onClick={() => exportData()}
                  >
                    <Download className="w-4 h-4" /> Export JSON
                  </Button>
                  
                  <div className="relative flex-1">
                    <input
                      type="file"
                      id="import-json"
                      accept=".json"
                      onChange={handleImport}
                      className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    />
                    <Button
                      variant="outline"
                      className="w-full rounded-xl h-12 font-bold gap-2 bg-muted/20 border-border/50 hover:bg-muted/30 transition-all"
                    >
                      <Upload className="w-4 h-4" /> Import JSON
                    </Button>
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground text-center font-medium px-4">
                  Export your configuration to share it or keep a backup. Importing will overwrite your current settings.
                </p>
              </section>
            </TabsContent>

            <TabsContent value="routines" className="space-y-6 mt-0 outline-none pb-8">
              <div className="bg-primary/5 rounded-2xl p-4 border border-primary/10">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-full text-primary">
                    <CalendarDays className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">Routine Templates</h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      Define the default blocks for your days. These blocks will be applied automatically when you switch a day between Office and Home.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3 w-full font-bold h-8 border-primary/20 hover:bg-primary/10 hover:text-primary transition-colors text-xs gap-2 shadow-sm"
                      onClick={() => {
                        loadDefaultSchedule();
                        toast.success('Default routine loaded', {
                          description: 'Your week was replaced with the default routine.',
                          icon: <CheckCircle2 className="w-4 h-4" />,
                        });
                        onOpenChange(false);
                      }}
                    >
                      <RotateCcw className="w-3 h-3" /> Preload Default Routine
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 bg-muted/40 p-1 rounded-xl">
                <button
                  onClick={() => setRoutineTab('office')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${routineTab === 'office' ? 'bg-foreground text-background shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  <Briefcase className="w-3.5 h-3.5" /> Office
                </button>
                <button
                  onClick={() => setRoutineTab('home')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${routineTab === 'home' ? 'bg-foreground text-background shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  <Home className="w-3.5 h-3.5" /> Home
                </button>
              </div>

              <div className="animate-in fade-in slide-in-from-bottom-2 duration-200">
                {routineTab === 'office'
                  ? renderRoutineEditor(officeRoutine, updateOfficeRoutine, 'office')
                  : renderRoutineEditor(homeRoutine, updateHomeRoutine, 'home')
                }
              </div>

              <Button
                variant="outline"
                className="w-full h-8 text-xs border-dashed gap-2 rounded-xl"
                onClick={handleAddRoutineBlock}
              >
                <Plus className="w-3 h-3" /> Add Routine Element
              </Button>

              <Separator className="bg-border/40" />

              <div className="bg-destructive/5 rounded-2xl p-4 border border-destructive/10 space-y-3">
                <h3 className="text-sm font-bold text-destructive flex items-center gap-2">
                  <RotateCcw className="w-4 h-4" /> Reset Calendar
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Clear all current blocks and reload default routines across the entire week.
                </p>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="destructive"
                      className="w-full text-xs font-bold gap-2 rounded-xl shadow-lg hover:shadow-destructive/20 active:scale-95 transition-all"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Confirm Full Reset
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-[2rem] border-border/50 shadow-2xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-xl font-bold tracking-tight">Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription className="text-muted-foreground font-medium">
                        This action cannot be undone. All manually created time blocks will be deleted and default routine templates will be loaded for the entire week.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2 mt-4">
                      <AlertDialogCancel className="rounded-xl font-bold uppercase text-[10px] tracking-widest border-border/50 hover:bg-muted/50 transition-colors h-11">Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        className="rounded-xl font-bold uppercase text-[10px] tracking-widest bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-lg shadow-destructive/20 transition-all h-11"
                        onClick={() => {
                          loadDefaultSchedule();
                          toast.success('Calendar reset', {
                            description: 'Your week has been replaced with routine templates.',
                          });
                          onOpenChange(false);
                        }}
                      >
                        Yes, reset calendar
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
