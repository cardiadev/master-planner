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
} from 'lucide-react';
import { Button } from '@/components/ui/button';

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
      <header className="bg-card/80 border-b border-border/50 px-8 py-5 flex items-center justify-between sticky top-0 z-50 backdrop-blur-md">
        <div className="flex items-center gap-5">
          <div className="bg-primary p-3 rounded-2xl text-primary-foreground shadow-[0_8px_16px_-4px_rgba(0,0,0,0.2)]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-foreground tracking-tight leading-none">Master Planner</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em] mt-1 ml-0.5">
              Efficiency Dashboard
            </p>
          </div>
        </div>

        <div className="hidden lg:flex gap-10 items-center border-x border-border/50 px-10">
          {goals.map((goal: Goal) => (
            <div key={goal.id} className="flex items-center gap-3.5 group cursor-default">
              <div
                className="p-2.5 rounded-xl transition-transform group-hover:scale-110"
                style={{ backgroundColor: goal.color + '15', color: goal.color }}
              >
                {ICON_MAP[goal.icon || 'Target'] || <Target className="w-5 h-5" />}
              </div>
              <div>
                <div className="text-sm font-black text-foreground">{goal.title}</div>
                <div className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">
                  Meta:{' '}
                  <span className="text-foreground/70">
                    {new Date(goal.deadline).toLocaleDateString('es-MX', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={onOpenSettings} className="rounded-xl border-border/50 hover:bg-muted/50 transition-colors">
            <Settings className="w-4 h-4" />
          </Button>
          <Button onClick={onOpenExport} className="gap-2.5 px-6 rounded-xl font-black shadow-lg shadow-primary/20 hover:translate-y-[-1px] active:translate-y-0 transition-all">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Exportar</span>
          </Button>
        </div>
      </header>

      <section className="bg-primary text-primary-foreground px-8 py-3.5 flex items-center gap-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none" />
        <div className="bg-white/20 p-1.5 rounded-lg backdrop-blur-sm">
          <Info className="w-4 h-4" />
        </div>
        <p className="text-xs font-bold tracking-tight">
          <span className="opacity-80">Higiene del Sueño:</span> Se han bloqueado exactamente{' '}
          <span className="font-black underline decoration-white/30 underline-offset-4">7 horas de descanso</span>{' '}
          <span className="opacity-80">priorizando tu hora de levantada.</span>
        </p>
      </section>
    </>
  );
}
