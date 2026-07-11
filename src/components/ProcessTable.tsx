import { Play, Pause, Square, RotateCcw } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { Process, Toast } from '../types';

const DEFAULT_PROCESSES: Process[] = [
  { id: 'fieldwork_daemon', name: 'fieldwork_daemon', status: 'suspended', cpu: 0.2, memory: 14.2, priority: 2 },
  { id: 'football_craving', name: 'football_craving', status: 'running', cpu: 8.7, memory: 62.1, priority: 7 },
  { id: 'gpt56_waiter', name: 'gpt56_waiter', status: 'completed', cpu: 0, memory: 0.8, priority: 1 },
  { id: 'runtime_learning', name: 'runtime_learning', status: 'running', cpu: 24.3, memory: 156.4, priority: 9 },
  { id: 'ex_cache', name: 'ex_cache', status: 'background', cpu: 3.1, memory: 88.7, priority: 4 },
  { id: 'romantic_projection', name: 'romantic_projection', status: 'blocked', cpu: 0, memory: 12.4, priority: 5 },
  { id: 'cv_revision_loop', name: 'cv_revision_loop', status: 'idle', cpu: 0, memory: 4.2, priority: 1 },
  { id: 'otter_os_dashboard', name: 'otter_os_dashboard', status: 'running', cpu: 2.8, memory: 32.6, priority: 3 },
];

interface Props {
  onToast: (toast: Omit<Toast, 'id'>) => void;
}

const STATUS_STYLE: Record<Process['status'], { text: string; bg: string; dot: string }> = {
  running: { text: 'text-kelp-400', bg: 'bg-kelp-400/8', dot: 'bg-kelp-400' },
  suspended: { text: 'text-sun-400', bg: 'bg-sun-400/8', dot: 'bg-sun-400' },
  completed: { text: 'text-cream-dim', bg: 'bg-cream-dim/5', dot: 'bg-cream-dim/40' },
  background: { text: 'text-river-400/70', bg: 'bg-river-400/5', dot: 'bg-river-400/50' },
  blocked: { text: 'text-coral-400', bg: 'bg-coral-400/8', dot: 'bg-coral-400' },
  idle: { text: 'text-cream-dim/50', bg: 'bg-cream-dim/3', dot: 'bg-cream-dim/20' },
};

const PROCESS_MESSAGES: Record<string, Record<string, string>> = {
  ex_cache: {
    suspend: 'ex_cache suspended. Memories temporarily shelved.',
    resume: 'ex_cache resumed. Some things refuse to stay buried.',
    terminate: 'ex_cache cannot be fully terminated. Residual fragments persist.',
    restart: 'ex_cache restarted. Old ghosts re-indexed.',
  },
  football_craving: {
    suspend: 'football_craving suspended. Withdrawal pending.',
    resume: 'football_craving resumed. ⚽ Dopamine spike detected.',
    terminate: 'football_craving cannot be terminated. It lives in the bones.',
    restart: 'football_craving restarted automatically. Resistance is futile.',
  },
  romantic_projection: {
    suspend: 'romantic_projection suspended successfully. Evidence gate holding.',
    resume: 'romantic_projection resumed. CI may reject this.',
    terminate: 'romantic_projection terminated. Self-preservation intact.',
    restart: 'romantic_projection restarted. Recommend running Romantic CI first.',
  },
  runtime_learning: {
    suspend: 'runtime_learning suspended. Cognitive load reduced.',
    resume: 'runtime_learning resumed. Brace for overclock.',
    terminate: 'runtime_learning terminated. For now.',
    restart: 'runtime_learning restarted. Late-night architecture decisions incoming.',
  },
  cv_revision_loop: {
    suspend: 'cv_revision_loop suspended. Version v5 remains.',
    resume: 'cv_revision_loop resumed. v6 is a trap.',
    terminate: 'cv_revision_loop terminated. Leave v5 alone.',
    restart: 'cv_revision_loop restarted. You said you would not do this.',
  },
  fieldwork_daemon: {
    suspend: 'fieldwork_daemon suspended. Salt levels stabilizing.',
    resume: 'fieldwork_daemon resumed. Rehydration advised.',
    terminate: 'fieldwork_daemon terminated. Equipment stored.',
    restart: 'fieldwork_daemon restarted. Sunscreen check: incomplete.',
  },
  gpt56_waiter: {
    suspend: 'gpt56_waiter suspended. Model not released yet.',
    resume: 'gpt56_waiter resumed. Still waiting.',
    terminate: 'gpt56_waiter terminated. It was never running.',
    restart: 'gpt56_waiter restarted. Patience is a virtue.',
  },
  otter_os_dashboard: {
    suspend: 'otter_os_dashboard suspended. Self-observation paused.',
    resume: 'otter_os_dashboard resumed. Watching itself watch itself.',
    terminate: 'otter_os_dashboard cannot terminate itself.',
    restart: 'otter_os_dashboard restarted. Recursive loop intact.',
  },
};

export function ProcessTable({ onToast }: Props) {
  const [processes, setProcesses] = useLocalStorage<Process[]>('otteros-processes', DEFAULT_PROCESSES);

  const getActionStatus = (id: string, action: string): Process['status'] => {
    switch (action) {
      case 'resume': case 'restart': return 'running';
      case 'suspend': return 'suspended';
      case 'terminate': return id === 'ex_cache' ? 'background' : 'completed';
      default: return 'suspended';
    }
  };

  const updateProcess = (id: string, action: 'resume' | 'suspend' | 'terminate' | 'restart') => {
    const newStatus = getActionStatus(id, action);
    setProcesses((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const cpu = newStatus === 'running' ? Math.round((Math.random() * 10 + 1) * 10) / 10 : 0;
        return { ...p, status: newStatus, cpu };
      })
    );

    const specific = PROCESS_MESSAGES[id]?.[action];
    const name = processes.find((p) => p.id === id)?.name || id;
    onToast({
      message: specific || { resume: `${name} resumed.`, suspend: `${name} suspended.`, terminate: `${name} terminated.`, restart: `${name} restarted.` }[action],
      type: 'info',
    });
  };

  return (
    <section>
      <h2 className="text-xs font-semibold text-cream-muted uppercase tracking-wider mb-3">
        Active Processes
      </h2>
      <div className="card-panel overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-shell-400/5">
              <th className="text-left px-5 py-3 text-[10px] text-cream-dim font-semibold uppercase tracking-wider">Process</th>
              <th className="text-left px-5 py-3 text-[10px] text-cream-dim font-semibold uppercase tracking-wider">Status</th>
              <th className="text-right px-5 py-3 text-[10px] text-cream-dim font-semibold uppercase tracking-wider">CPU</th>
              <th className="text-right px-5 py-3 text-[10px] text-cream-dim font-semibold uppercase tracking-wider">Memory</th>
              <th className="text-right px-5 py-3 text-[10px] text-cream-dim font-semibold uppercase tracking-wider">Priority</th>
              <th className="text-center px-5 py-3 text-[10px] text-cream-dim font-semibold uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {processes.map((p) => {
              const style = STATUS_STYLE[p.status];
              return (
                <tr key={p.id} className="border-b border-shell-400/3 hover:bg-shell-400/3 transition-colors">
                  <td className="px-5 py-3">
                    <span className="text-[13px] text-cream/80 font-medium font-mono">{p.name}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold rounded-full px-2.5 py-0.5 ${style.text} ${style.bg}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <span className="text-[13px] text-cream-muted font-mono">{p.cpu.toFixed(1)}%</span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <span className="text-[13px] text-cream-muted font-mono">{p.memory.toFixed(1)} MB</span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <span className="text-[13px] text-cream-muted font-mono">{p.priority}</span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-center gap-0.5">
                      <button onClick={() => updateProcess(p.id, 'resume')}
                        className="p-1.5 text-cream-dim/30 hover:text-kelp-400 hover:bg-kelp-400/8 rounded-lg transition-colors"
                        title={`Resume ${p.name}`} aria-label={`Resume process ${p.name}`}>
                        <Play size={15} />
                      </button>
                      <button onClick={() => updateProcess(p.id, 'suspend')}
                        className="p-1.5 text-cream-dim/30 hover:text-sun-400 hover:bg-sun-400/8 rounded-lg transition-colors"
                        title={`Suspend ${p.name}`} aria-label={`Suspend process ${p.name}`}>
                        <Pause size={15} />
                      </button>
                      <button onClick={() => updateProcess(p.id, 'terminate')}
                        className="p-1.5 text-cream-dim/30 hover:text-coral-400 hover:bg-coral-400/8 rounded-lg transition-colors"
                        title={`Terminate ${p.name}`} aria-label={`Terminate process ${p.name}`}>
                        <Square size={15} />
                      </button>
                      <button onClick={() => updateProcess(p.id, 'restart')}
                        className="p-1.5 text-cream-dim/30 hover:text-river-400 hover:bg-river-400/8 rounded-lg transition-colors"
                        title={`Restart ${p.name}`} aria-label={`Restart process ${p.name}`}>
                        <RotateCcw size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
