'use client';

import { useState } from 'react';
import { usePlannerStore } from '@/lib/store';
import { TimeBlock } from '@/lib/types';
import { generateICS, generateGCalLink, downloadFile } from '@/lib/export-utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Download,
  ExternalLink,
  Calendar,
  FileDown,
  Link as LinkIcon,
  CheckCircle2,
  Copy,
} from 'lucide-react';

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExportDialog({ open, onOpenChange }: ExportDialogProps) {
  const activityTypes = usePlannerStore((s) => s.activityTypes);
  const timeBlocks = usePlannerStore((s) => s.timeBlocks);

  const [selectedTypes, setSelectedTypes] = useState<string[]>(
    activityTypes.map((t) => t.id)
  );
  const [enableRecurrence, setEnableRecurrence] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleType = (id: string) => {
    setSelectedTypes((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const filteredBlocks = timeBlocks.filter((b) => selectedTypes.includes(b.typeId));

  // If recurrence is enabled, add recurrence rules to blocks that don't have them
  const exportBlocks: TimeBlock[] = filteredBlocks.map((b) => {
    if (enableRecurrence && !b.recurrence) {
      return {
        ...b,
        recurrence: { frequency: 'WEEKLY' as const, days: [b.day] },
      };
    }
    return b;
  });

  const handleDownloadICS = () => {
    const selectedTypeNames = activityTypes
      .filter((t) => selectedTypes.includes(t.id))
      .map((t) => t.name)
      .join(', ');
    const calName = `Master Planner - ${selectedTypeNames}`;
    const ics = generateICS(exportBlocks, activityTypes, calName);
    const filename = `master-planner-${selectedTypes.join('-')}.ics`;
    downloadFile(ics, filename);
  };

  const handleDownloadByType = (typeId: string) => {
    const typeName = activityTypes.find((t) => t.id === typeId)?.name || typeId;
    const blocks = exportBlocks.filter((b) => b.typeId === typeId);
    const ics = generateICS(blocks, activityTypes, `Master Planner - ${typeName}`);
    downloadFile(ics, `master-planner-${typeId}.ics`);
  };

  const handleCopyLink = (link: string, id: string) => {
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] rounded-[2rem] border-border/50 shadow-2xl p-0 overflow-hidden">
        <DialogHeader className="px-8 pt-8 pb-4 bg-muted/20 border-b border-border/50">
          <DialogTitle className="flex items-center gap-3 text-2xl font-black tracking-tight">
            <div className="bg-primary/10 p-1.5 rounded-lg">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            Exportar Calendario
          </DialogTitle>
          <DialogDescription className="text-muted-foreground/80 font-medium">
            Integra tu planificación con Google Calendar u otras apps.
          </DialogDescription>
        </DialogHeader>

        <div className="p-8 space-y-8 overflow-y-auto">
          {/* Type Filter */}
          <div className="space-y-4">
            <Label className="text-[11px] font-black uppercase tracking-[0.15em] ml-1">Filtrar por Categoría</Label>
            <div className="flex flex-wrap gap-2.5">
              {activityTypes.map((type) => {
                const count = timeBlocks.filter((b) => b.typeId === type.id).length;
                const isSelected = selectedTypes.includes(type.id);
                return (
                  <label
                    key={type.id}
                    className={`flex items-center gap-2.5 px-4 py-2 rounded-xl text-[10px] font-black border transition-all cursor-pointer shadow-sm ${
                      isSelected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border/50 bg-muted/20 text-muted-foreground hover:border-primary/30'
                    }`}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleType(type.id)}
                      className="hidden"
                    />
                    <div
                      className={`w-2 h-2 rounded-full border border-white/20`}
                      style={{ backgroundColor: isSelected ? 'white' : type.color }}
                    />
                    {type.name.toUpperCase()}
                    <Badge className={`text-[9px] px-1.5 py-0 rounded-md border-none ${isSelected ? 'bg-white/20 text-white' : 'bg-primary/10 text-primary'}`}>
                      {count}
                    </Badge>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Recurrence Toggle */}
          <div className="flex items-center justify-between p-5 bg-primary/5 rounded-[1.5rem] border border-primary/10">
            <div className="space-y-0.5">
              <Label htmlFor="recur" className="text-sm font-bold">
                Exportar como recurrente
              </Label>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight">
                Se repetirá cada semana automáticamente
              </p>
            </div>
            <Switch id="recur" checked={enableRecurrence} onCheckedChange={setEnableRecurrence} />
          </div>

          <Separator className="bg-border/50" />

          {/* Export Options */}
          <Tabs defaultValue="ics" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-muted/20 p-1.5 rounded-2xl h-14">
              <TabsTrigger value="ics" className="gap-2.5 rounded-xl font-black data-[state=active]:shadow-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">
                <FileDown className="w-4 h-4" /> ARCHIVO .ICS
              </TabsTrigger>
              <TabsTrigger value="links" className="gap-2.5 rounded-xl font-black data-[state=active]:shadow-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">
                <LinkIcon className="w-4 h-4" /> LINKS GOOGLE
              </TabsTrigger>
            </TabsList>

            <TabsContent value="ics" className="space-y-6 mt-6 focus-visible:outline-none">
              <div className="bg-muted/10 p-5 rounded-2xl border border-border/10">
                <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                  Descarga archivos .ics para importar a Google Calendar, Apple Calendar u
                  Outlook. Recomendamos exportar por categoría si usas múltiples calendarios.
                </p>
              </div>

              <div className="space-y-3">
                <Button onClick={handleDownloadICS} className="w-full h-12 gap-3 text-sm font-black rounded-2xl shadow-lg shadow-primary/20 hover:scale-[1.01] transition-all" disabled={filteredBlocks.length === 0}>
                  <Download className="w-4 h-4" />
                  DESCARGAR TODO ({filteredBlocks.length} EVENTOS)
                </Button>

                <div className="relative py-4 flex items-center justify-center">
                  <Separator className="bg-border/30" />
                  <span className="absolute bg-card px-4 text-[9px] font-black text-muted-foreground/50 tracking-[0.2em]">O POR CATEGORÍA</span>
                </div>

                <ScrollArea className="h-[200px] pr-4">
                  <div className="grid gap-2.5">
                    {activityTypes
                      .filter((t) => selectedTypes.includes(t.id))
                      .map((type) => {
                        const count = filteredBlocks.filter((b) => b.typeId === type.id).length;
                        if (count === 0) return null;
                        return (
                          <Button
                            key={type.id}
                            variant="outline"
                            className="w-full h-11 justify-between rounded-xl border-border/50 hover:bg-muted/30 transition-all font-bold group"
                            onClick={() => handleDownloadByType(type.id)}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className="w-3 h-3 rounded-full shadow-[0_0_8px] shadow-transparent group-hover:shadow-current transition-all"
                                style={{ backgroundColor: type.color }}
                              />
                              <span className="text-xs">{type.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-[9px] font-black bg-primary/5 text-primary border-none">
                                {count}
                              </Badge>
                              <Download className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </Button>
                        );
                      })}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>

            <TabsContent value="links" className="mt-6 focus-visible:outline-none">
              <div className="bg-muted/10 p-5 rounded-2xl border border-border/10 mb-6">
                <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                  Haz clic en un enlace para abrir Google Calendar directamente con el evento listo para guardar en tu cuenta.
                </p>
              </div>

              <ScrollArea className="h-[350px] pr-4">
                <div className="space-y-3">
                  {exportBlocks.length === 0 && (
                    <div className="text-center py-12 border border-dashed border-border/50 rounded-[2rem]">
                      <p className="text-sm font-bold text-muted-foreground">
                        No hay eventos seleccionados
                      </p>
                      <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest mt-1">
                        Selecciona al menos una categoría arriba
                      </p>
                    </div>
                  )}
                  {exportBlocks.map((block) => {
                    const type = activityTypes.find((t) => t.id === block.typeId);
                    const link = generateGCalLink(block, activityTypes);
                    return (
                      <div
                        key={block.id}
                        className="flex items-center gap-4 p-4 rounded-2xl border border-border/50 bg-muted/10 hover:bg-muted/20 transition-all group"
                      >
                        <div
                          className="w-1.5 h-10 rounded-full shrink-0 shadow-[0_0_12px] shadow-transparent group-hover:shadow-current transition-all"
                          style={{ backgroundColor: type?.color }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-black truncate">{block.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tight">{type?.name}</span>
                            <span className="text-[10px] text-muted-foreground/30">•</span>
                            <span className="text-[10px] text-muted-foreground font-bold">{['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][block.day]}</span>
                          </div>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 rounded-xl border-border/50 bg-card hover:bg-primary/5 hover:text-primary transition-all"
                            onClick={() => handleCopyLink(link, block.id)}
                          >
                            {copiedId === block.id ? (
                              <CheckCircle2 className="w-4 h-4 text-green-500" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 rounded-xl border-border/50 bg-card hover:bg-primary/5 hover:text-primary transition-all"
                            asChild
                          >
                            <a href={link} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
