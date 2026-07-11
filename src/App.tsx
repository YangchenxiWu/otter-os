import { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { SystemStatus } from './components/SystemStatus';
import { PriorityIntervention } from './components/PriorityIntervention';
import { ProcessTable } from './components/ProcessTable';
import { RomanticCI } from './components/RomanticCI';
import { OtterAssistant } from './components/OtterAssistant';
import { DailyMission } from './components/DailyMission';
import { IncidentLog } from './components/IncidentLog';
import { ToastContainer } from './components/Toast';
import type { Toast } from './types';

let toastId = 0;

function App() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = (++toastId).toString();
    setToasts((prev) => [...prev, { ...toast, id }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <div className="min-h-screen bg-otter-900 text-cream">
      <Header />

      <main className="max-w-[1480px] mx-auto px-6 py-6 pb-24 space-y-6">
        {/* 1. System Status — 3×2 grid */}
        <SystemStatus />

        {/* 2. Priority Intervention — dominant card */}
        <PriorityIntervention />

        {/* 3. Main workspace — 8+4 columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: 8 cols — Active Processes + Romantic CI */}
          <div className="lg:col-span-8 space-y-6">
            <ProcessTable onToast={addToast} />
            <RomanticCI />
          </div>

          {/* Right: 4 cols — Otter Assistant + Daily Mission + Incident Log */}
          <div className="lg:col-span-4 space-y-6">
            <OtterAssistant />
            <DailyMission />
            <IncidentLog />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-shell-400/5 bg-otter-800/30 py-4 text-center">
        <p className="text-[11px] text-cream-dim font-medium">
          OtterOS 0.4.0 · saltwater-fieldwork-nightly
        </p>
        <p className="text-[10px] text-cream-dim/50 mt-0.5">
          A gray-tested personal operating system for an overheated, romance-unstable research otter
        </p>
      </footer>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default App;
