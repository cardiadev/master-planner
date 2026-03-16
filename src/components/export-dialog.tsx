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
      <DialogContent className="sm:max-w-2xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Exportar al Calendario
          </DialogTitle>
          <DialogDescription className="sr-only">
            Exporta tus bloques de tiempo como archivos .ICS o links de Google Calendar
          </DialogDescription>
        </DialogHeader>

        {/* Type Filter */}
        <div className="space-y-3">
          <Label className="text-sm font-semibold">Filtrar por tipo de actividad:</Label>
          <div className="flex flex-wrap gap-2">
            {activityTypes.map((type) => {
              const count = timeBlocks.filter((b) => b.typeId === type.id).length;
              return (
                <label
                  key={type.id}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    selectedTypes.includes(type.id)
                      ? 'border-primary bg-primary/10 text-foreground'
                      : 'border-border bg-card text-muted-foreground'
                  }`}
                >
                  <Checkbox
                    checked={selectedTypes.includes(type.id)}
                    onCheckedChange={() => toggleType(type.id)}
                    className="hidden"
                  />
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: type.color }}
                  />
                  {type.name}
                  <Badge variant="secondary" className="text-[9px] px-1.5 py-0">
                    {count}
                  </Badge>
                </label>
              );
            })}
          </div>
        </div>

        {/* Recurrence Toggle */}
        <div className="flex items-center justify-between py-2 px-3 bg-muted/30 rounded-lg">
          <div>
            <Label htmlFor="recur" className="text-sm font-semibold">
              Exportar como recurrente (semanal)
            </Label>
            <p className="text-[10px] text-muted-foreground">
              Los eventos se repetirán cada semana automáticamente
            </p>
          </div>
          <Switch id="recur" checked={enableRecurrence} onCheckedChange={setEnableRecurrence} />
        </div>

        <Separator />

        {/* Export Options */}
        <Tabs defaultValue="ics" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="ics" className="gap-2">
              <FileDown className="w-4 h-4" /> Archivo .ICS
            </TabsTrigger>
            <TabsTrigger value="links" className="gap-2">
              <LinkIcon className="w-4 h-4" /> Links Google Calendar
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ics" className="space-y-3 mt-4">
            <p className="text-xs text-muted-foreground">
              Descarga archivos .ics para importar directamente a Google Calendar, Apple Calendar u
              Outlook. Puedes importarlos como calendarios separados.
            </p>

            <Button onClick={handleDownloadICS} className="w-full gap-2" disabled={filteredBlocks.length === 0}>
              <Download className="w-4 h-4" />
              Descargar todo ({filteredBlocks.length} eventos)
            </Button>

            <Separator />

            <Label className="text-xs font-semibold text-muted-foreground">
              O descarga por tipo (para calendarios separados):
            </Label>
            <div className="grid gap-2">
              {activityTypes
                .filter((t) => selectedTypes.includes(t.id))
                .map((type) => {
                  const count = filteredBlocks.filter((b) => b.typeId === type.id).length;
                  if (count === 0) return null;
                  return (
                    <Button
                      key={type.id}
                      variant="outline"
                      className="w-full justify-between"
                      onClick={() => handleDownloadByType(type.id)}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: type.color }}
                        />
                        {type.name}
                      </div>
                      <Badge variant="secondary" className="text-[10px]">
                        {count} eventos
                      </Badge>
                    </Button>
                  );
                })}
            </div>
          </TabsContent>

          <TabsContent value="links" className="mt-4">
            <p className="text-xs text-muted-foreground mb-3">
              Click en un enlace para abrir Google Calendar directamente con el evento listo para
              guardar.
            </p>

            <ScrollArea className="h-[300px] pr-3">
              <div className="space-y-2">
                {exportBlocks.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-6">
                    Selecciona al menos un tipo de actividad
                  </p>
                )}
                {exportBlocks.map((block) => {
                  const type = activityTypes.find((t) => t.id === block.typeId);
                  const link = generateGCalLink(block, activityTypes);
                  return (
                    <div
                      key={block.id}
                      className="flex items-center gap-2 p-2 rounded-lg border border-border hover:bg-muted/30 transition-colors"
                    >
                      <div
                        className="w-2 h-8 rounded-full shrink-0"
                        style={{ backgroundColor: type?.color }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">{block.title}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {type?.name} · {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'][block.day]}
                        </p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => handleCopyLink(link, block.id)}
                        >
                          {copiedId === block.id ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          asChild
                        >
                          <a href={link} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-3.5 h-3.5" />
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
      </DialogContent>
    </Dialog>
  );
}
