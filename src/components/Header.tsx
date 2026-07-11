import { useState, useEffect, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { SystemStatusItem } from '../types';

export function Header() {
  const [time, setTime] = useState(new Date());
  const [items] = useLocalStorage<SystemStatusItem[]>('otteros-system-status', []);

  const criticalCount = useMemo(
    () => items.filter((i) => i.severity === 'crit').length,
    [items]
  );

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-otter-900/80 backdrop-blur-lg border-b border-shell-400/5">
      <div className="max-w-[1480px] mx-auto px-6 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-base select-none">🦦</span>
            <span className="text-sm font-semibold text-cream tracking-tight">
              OtterOS
            </span>
          </div>
          <span className="text-[10px] text-cream-dim/50">|</span>
          <span className="text-[10px] text-cream-dim font-medium hidden sm:inline">
            0.4.0
          </span>
          <span className="text-[10px] text-cream-dim/30 hidden md:inline">
            saltwater-fieldwork-nightly
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* System state */}
          <div className="flex items-center gap-1.5">
            <span className={`status-dot ${criticalCount > 0 ? 'crit' : 'ok'}`} />
            <span className="text-[11px] text-cream-dim font-medium hidden sm:inline">
              {criticalCount > 0
                ? `${criticalCount} alert${criticalCount > 1 ? 's' : ''}`
                : 'System operational'}
            </span>
          </div>

          {/* Time */}
          <span className="text-[11px] text-cream-dim font-medium tabular-nums bg-otter-800/60 rounded-lg px-2.5 py-1">
            {time.toLocaleTimeString('zh-CN', { hour12: false })}
          </span>
        </div>
      </div>
    </header>
  );
}
