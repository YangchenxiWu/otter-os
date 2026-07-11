import { useState } from 'react';
import { Pencil, Check } from 'lucide-react';
import type { SystemStatusItem } from '../types';

interface Props {
  item: SystemStatusItem;
  onUpdate: (id: string, value: number) => void;
}

const ICONS: Record<string, string> = {
  'zap': '⚡',
  'droplets': '💧',
  'moon': '🌙',
  'flask': '🧂',
  'heart': '🫀',
  'cpu': '🧠',
};

export function StatusCard({ item, onUpdate }: Props) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(item.value);

  const severityColor = {
    ok: 'text-kelp-400',
    warn: 'text-sun-400',
    crit: 'text-coral-400',
  };

  const progressClass = item.severity === 'crit' ? 'crit' : item.severity === 'warn' ? 'warn' : '';

  const handleSave = () => {
    onUpdate(item.id, Math.max(0, Math.min(100, editValue)));
    setEditing(false);
  };

  return (
    <div className="card-panel p-4 flex flex-col gap-2.5">
      {/* Top row: icon + label + value */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base">{ICONS[item.icon] || '📊'}</span>
          <span className="text-[13px] font-semibold text-cream/85">{item.label}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {editing ? (
            <div className="flex items-center gap-1">
              <input
                type="number"
                value={editValue}
                onChange={(e) => setEditValue(Number(e.target.value))}
                className="w-14 bg-otter-800 border border-shell-400/15 rounded-lg px-1.5 py-0.5 text-xs text-cream font-medium text-right focus:outline-none focus:border-shell-400/30"
                min={0} max={100} autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              />
              <button onClick={handleSave} className="p-1 text-kelp-400 hover:text-kelp-300 transition-colors">
                <Check size={14} />
              </button>
            </div>
          ) : (
            <>
              <span className={`text-xl font-bold tracking-tight ${severityColor[item.severity]}`}>
                {item.value}{item.unit}
              </span>
              <button
                onClick={() => { setEditValue(item.value); setEditing(true); }}
                className="p-0.5 text-cream-dim/40 hover:text-cream-muted transition-colors"
                title="Edit value"
                aria-label={`Edit ${item.label} value`}
              >
                <Pencil size={12} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Progress */}
      <progress className={`w-full ${progressClass}`} value={item.value} max={100} />

      {/* Bottom: interpretation + severity label */}
      <div className="flex items-center justify-between">
        <span className="text-[12px] text-cream-muted leading-tight">
          {item.interpretation}
        </span>
        <span className={`text-[10px] font-semibold uppercase ${severityColor[item.severity]}`}>
          {item.severity}
        </span>
      </div>
    </div>
  );
}
