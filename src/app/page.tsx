'use client';

import { useState } from 'react';
import { Header } from '@/components/header';
import { CalendarGrid } from '@/components/calendar-grid';
import { ExportDialog } from '@/components/export-dialog';
import { SettingsSheet } from '@/components/settings-sheet';

export default function Home() {
  const [showExport, setShowExport] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header
        onOpenExport={() => setShowExport(true)}
        onOpenSettings={() => setShowSettings(true)}
      />

      <main className="flex-1 flex flex-col overflow-hidden">
        <CalendarGrid />
      </main>

      <ExportDialog open={showExport} onOpenChange={setShowExport} />
      <SettingsSheet open={showSettings} onOpenChange={setShowSettings} />
    </div>
  );
}
