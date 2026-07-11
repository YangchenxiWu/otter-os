import { StatusCard } from './StatusCard';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { SystemStatusItem } from '../types';

const DEFAULTS: SystemStatusItem[] = [
  { id: 'atp', label: 'ATP', value: 31, unit: '%', interpretation: 'Biological runtime degraded.', icon: 'zap', severity: 'crit' },
  { id: 'hydration', label: 'Hydration', value: 25, unit: '%', interpretation: 'Electrolyte patch recommended.', icon: 'droplets', severity: 'warn' },
  { id: 'sleep-debt', label: 'Sleep Debt', value: 15, unit: '%', interpretation: 'Do not trust architectural decisions.', icon: 'moon', severity: 'crit' },
  { id: 'salt-level', label: 'Salt Level', value: 88, unit: '%', interpretation: 'Fieldwork-induced crystallization detected.', icon: 'flask', severity: 'warn' },
  { id: 'romantic-brain', label: 'Romantic Brain', value: 72, unit: '%', interpretation: 'Evidence gate bypass risk elevated.', icon: 'heart', severity: 'warn' },
  { id: 'codex-dep', label: 'Codex Dependency', value: 85, unit: '%', interpretation: 'Quota reset being monitored.', icon: 'cpu', severity: 'crit' },
];

export function SystemStatus() {
  const [items, setItems] = useLocalStorage<SystemStatusItem[]>('otteros-system-status', DEFAULTS);

  const handleUpdate = (id: string, value: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, value, severity: value > 70 ? 'crit' : value > 40 ? 'warn' : 'ok' }
          : item
      )
    );
  };

  const criticalCount = items.filter((i) => i.severity === 'crit').length;

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold text-cream-muted uppercase tracking-wider">
          System Status
        </h2>
        {criticalCount > 0 && (
          <span className="text-[10px] font-semibold text-coral-400 bg-coral-400/8 rounded-full px-2 py-0.5">
            {criticalCount} critical
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((item) => (
          <StatusCard key={item.id} item={item} onUpdate={handleUpdate} />
        ))}
      </div>
    </section>
  );
}
