'use client';

import { usePlannerStore } from '@/lib/store';
import { Goal } from '@/lib/types';
import {
  CheckCircle2,
  Download,
  Settings,
  Info,
  BookOpen,
  Cloud,
  Target,
  CalendarDays,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const ICON_MAP: Record<string, React.ReactNode> = {
  BookOpen: <BookOpen className="w-5 h-5" />,
  Cloud: <Cloud className="w-5 h-5" />,
  Target: <Target className="w-5 h-5" />,
};

interface HeaderProps {
  onOpenExport: () => void;
  onOpenSettings: () => void;
}

export function Header({ onOpenExport, onOpenSettings }: HeaderProps) {
  const goals = usePlannerStore((s) => s.goals);

  return (
    <>
      <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-50 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="bg-primary p-2.5 rounded-xl text-primary-foreground shadow-lg">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-foreground tracking-tight">Master Planner</h1>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em]">
              Efficiency Dashboard
            </p>
          </div>
        </div>

        <div className="hidden md:flex gap-6 items-center border-x border-border px-6">
          {goals.map((goal: Goal) => (
            <div key={goal.id} className="flex items-center gap-2.5">
              <div
                className="p-2 rounded-lg"
                style={{ backgroundColor: goal.color + '20', color: goal.color }}
              >
                {ICON_MAP[goal.icon || 'Target'] || <Target className="w-5 h-5" />}
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">{goal.title}</div>
                <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                  Meta:{' '}
                  {new Date(goal.deadline).toLocaleDateString('es-MX', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={onOpenSettings}>
            <Settings className="w-4 h-4" />
          </Button>
          <Button onClick={onOpenExport} className="gap-2">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Exportar</span>
          </Button>
        </div>
      </header>

      <section className="bg-primary text-primary-foreground px-6 py-2.5 flex items-center gap-3">
        <div className="bg-primary-foreground/20 p-1 rounded-md">
          <Info className="w-4 h-4" />
        </div>
        <p className="text-xs font-medium tracking-tight opacity-90">
          <span className="font-bold">Higiene del Sueño:</span> Se han bloqueado exactamente{' '}
          <span className="font-black">7 horas de descanso</span> priorizando tu hora de levantada.
        </p>
      </section>
    </>
  );
}
