import { useState } from 'react';
import { Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { Incident } from '../types';

const DEFAULT_INCIDENTS: Incident[] = [
  { id: '1', timestamp: '2026-07-08T14:30:00', category: 'fieldwork', severity: 'high', description: 'High-temperature total-station fieldwork' },
  { id: '2', timestamp: '2026-07-08T18:00:00', category: 'football', severity: 'medium', description: 'Football-related critical hit' },
  { id: '3', timestamp: '2026-07-08T20:15:00', category: 'wildlife', severity: 'low', description: 'Ant ambush after returning home' },
  { id: '4', timestamp: '2026-07-09T09:00:00', category: 'codex', severity: 'critical', description: 'Codex quota exhaustion' },
  { id: '5', timestamp: '2026-07-09T22:45:00', category: 'gpt', severity: 'medium', description: 'GPT-5.6 rollout fixation' },
  { id: '6', timestamp: '2026-07-10T01:20:00', category: 'career', severity: 'medium', description: 'CV revision loop reached v5' },
  { id: '7', timestamp: '2026-07-10T02:30:00', category: 'runtime', severity: 'high', description: 'Runtime learning caused cognitive overclock' },
  { id: '8', timestamp: '2026-07-10T03:00:00', category: 'romantic', severity: 'critical', description: 'Romantic projection attempted to bypass evidence gate' },
];

const SEVERITY_VARIANT: Record<Incident['severity'], string> = {
  low: 'bg-cream-dim/5 text-cream-dim',
  medium: 'bg-sun-400/8 text-sun-400',
  high: 'bg-coral-400/8 text-coral-400',
  critical: 'bg-coral-400/12 text-coral-400',
};

export function IncidentLog() {
  const [incidents, setIncidents] = useLocalStorage<Incident[]>('otteros-incidents', DEFAULT_INCIDENTS);
  const [expanded, setExpanded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [newIncident, setNewIncident] = useState({
    category: 'fieldwork',
    severity: 'medium' as Incident['severity'],
    description: '',
  });

  const addIncident = () => {
    if (!newIncident.description.trim()) return;
    setIncidents((prev) => [{ id: Date.now().toString(), timestamp: new Date().toISOString(), ...newIncident }, ...prev]);
    setNewIncident({ category: 'fieldwork', severity: 'medium', description: '' });
    setShowForm(false);
  };

  const displayedIncidents = expanded ? incidents : incidents.slice(0, 5);

  return (
    <section>
      <h2 className="text-xs font-semibold text-cream-muted uppercase tracking-wider mb-3">
        Incident Log
      </h2>

      <div className="card-panel p-4 space-y-2">
        {displayedIncidents.map((incident) => (
          <div key={incident.id} className="flex items-start gap-3">
            {/* Severity bar */}
            <div className={`w-1 h-full min-h-[2.5rem] rounded-full shrink-0 mt-0.5 ${
              incident.severity === 'critical' ? 'bg-coral-400' :
              incident.severity === 'high' ? 'bg-coral-400/60' :
              incident.severity === 'medium' ? 'bg-sun-400' :
              'bg-cream-dim/30'
            }`} />

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${SEVERITY_VARIANT[incident.severity]}`}>
                  {incident.severity}
                </span>
                <span className="text-[11px] text-cream-muted font-medium">{incident.category}</span>
                <span className="text-[10px] text-cream-dim/50 font-mono">
                  {new Date(incident.timestamp).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </span>
              </div>
              <p className="text-[13px] text-cream/80 mt-0.5">{incident.description}</p>
            </div>
          </div>
        ))}

        {incidents.length > 5 && (
          <button onClick={() => setExpanded(!expanded)}
            className="w-full text-[11px] text-cream-dim/50 hover:text-river-400 transition-colors flex items-center justify-center gap-1 py-1 font-medium">
            {expanded ? <><ChevronUp size={12} /> Show less</> : <><ChevronDown size={12} /> Show all ({incidents.length})</>}
          </button>
        )}

        {showForm ? (
          <div className="space-y-2 pt-2 border-t border-shell-400/5">
            <select value={newIncident.category}
              onChange={(e) => setNewIncident((prev) => ({ ...prev, category: e.target.value }))}
              className="w-full bg-otter-700/40 border-0 rounded-lg px-3 py-1.5 text-[12px] text-cream-muted focus:outline-none focus:ring-1 focus:ring-river-400/20">
              <option value="fieldwork">fieldwork</option>
              <option value="football">football</option>
              <option value="wildlife">wildlife</option>
              <option value="codex">codex</option>
              <option value="gpt">gpt</option>
              <option value="career">career</option>
              <option value="runtime">runtime</option>
              <option value="romantic">romantic</option>
            </select>
            <select value={newIncident.severity}
              onChange={(e) => setNewIncident((prev) => ({ ...prev, severity: e.target.value as Incident['severity'] }))}
              className="w-full bg-otter-700/40 border-0 rounded-lg px-3 py-1.5 text-[12px] text-cream-muted focus:outline-none focus:ring-1 focus:ring-river-400/20">
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
              <option value="critical">critical</option>
            </select>
            <input type="text" value={newIncident.description}
              onChange={(e) => setNewIncident((prev) => ({ ...prev, description: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && addIncident()}
              placeholder="Description…"
              className="w-full bg-otter-700/40 border-0 rounded-lg px-3 py-1.5 text-[12px] text-cream-muted placeholder:text-cream-dim/25 focus:outline-none focus:ring-1 focus:ring-river-400/20" autoFocus />
            <div className="flex gap-2">
              <button onClick={addIncident} disabled={!newIncident.description.trim()}
                className="px-3 py-1.5 bg-river-400/8 rounded-lg text-river-400 text-[12px] font-semibold hover:bg-river-400/15 transition-colors disabled:opacity-20">Add</button>
              <button onClick={() => setShowForm(false)}
                className="px-3 py-1.5 bg-otter-700/40 rounded-lg text-cream-dim text-[12px] font-medium hover:bg-otter-600/50 transition-colors">Cancel</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setShowForm(true)}
            className="w-full text-[11px] text-cream-dim/40 hover:text-river-400 transition-colors flex items-center justify-center gap-1 py-1 font-medium">
            <Plus size={12} /> Log new incident
          </button>
        )}
      </div>
    </section>
  );
}
