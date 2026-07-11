import { useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { SystemStatusItem } from '../types';

const DIAGNOSES: Record<string, { emoji: string; phrases: string[] }> = {
  atp: {
    emoji: '😴',
    phrases: [
      'ATP at {value}%. Biological runtime degraded. Charge before making architectural decisions.',
      'ATP reserves critically low. You are running on fumes and caffeine. This is not a strategy.',
      'Energy systems approaching minimum viable threshold. Consider horizontal orientation.',
    ],
  },
  hydration: {
    emoji: '🥤',
    phrases: [
      'Hydration at {value}%. Electrolyte patch recommended before next fieldwork deployment.',
      'You are more salt than water right now. Drink before the headache arrives.',
    ],
  },
  'sleep-debt': {
    emoji: '🛌',
    phrases: [
      'Sleep debt at {value}%. Architectural opinions generated after 01:00 will not be trusted.',
      'Sleep reserves depleted. Your brain is running on cached judgments from yesterday.',
    ],
  },
  'salt-level': {
    emoji: '🌊',
    phrases: [
      'Salt level at {value}%. Fieldwork crystallization detected. Rinse cycle advised.',
    ],
  },
  'romantic-brain': {
    emoji: '💭',
    phrases: [
      'Romantic brain at {value}%. Evidence gate bypass risk elevated. Do not draft messages after 23:00.',
      'Romantic projection module active. Reminder: feelings are not architecture decisions.',
    ],
  },
  'codex-dep': {
    emoji: '📚',
    phrases: [
      'Codex dependency at {value}%. Quota anxiety detected. You wrote code before Codex. You still can.',
    ],
  },
};

function pickDiagnosis(items: SystemStatusItem[]): { emoji: string; text: string } {
  // Find the worst-status item
  const bySeverity = [...items].sort((a, b) => {
    const order = { crit: 0, warn: 1, ok: 2 };
    return order[a.severity] - order[b.severity];
  });
  const target = bySeverity[0];
  const config = DIAGNOSES[target.id] || DIAGNOSES.atp;
  const phrase = config.phrases[Math.floor(Math.random() * config.phrases.length)];
  return {
    emoji: config.emoji,
    text: phrase.replace('{value}', String(target.value)),
  };
}

export function OtterAssistant() {
  const [items] = useLocalStorage<SystemStatusItem[]>('otteros-system-status', []);
  const diagnosis = useMemo(() => pickDiagnosis(items.length > 0 ? items : [
    { id: 'atp', value: 31, label: 'ATP', unit: '%', interpretation: '', icon: '', severity: 'crit' },
  ]), [items]);

  const hasCriticals = items.filter((i) => i.severity === 'crit').length;

  return (
    <section>
      <h2 className="text-xs font-semibold text-cream-muted uppercase tracking-wider mb-3">
        Otter Assistant
      </h2>

      <div className="card-panel p-4">
        <div className="flex items-start gap-3.5">
          {/* Avatar */}
          <div className="w-11 h-11 rounded-2xl bg-otter-700/80 border border-shell-400/8 flex items-center justify-center text-2xl shrink-0 select-none">
            🦦
          </div>

          <div className="flex-1 min-w-0 space-y-2.5">
            {/* Status line */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`status-dot ${hasCriticals > 0 ? 'crit' : 'ok'}`} />
              <span className="text-[11px] text-cream-dim font-medium uppercase tracking-wider">
                {hasCriticals > 0 ? `${hasCriticals} critical alert${hasCriticals > 1 ? 's' : ''}` : 'System nominal'}
              </span>
            </div>

            {/* Diagnosis */}
            <div>
              <p className="text-sm text-cream/85 leading-relaxed">
                <span className="mr-1.5">{diagnosis.emoji}</span>
                {diagnosis.text}
              </p>
            </div>

            {/* Recommendation — context-aware */}
            <div className="pt-1.5 border-t border-shell-400/6">
              <p className="text-[12px] text-cream-muted leading-relaxed">
                <span className="text-shell-400 font-semibold">Recommendation: </span>
                {hasCriticals > 0
                  ? 'Hydrate, eat, and sleep before making any irreversible decisions.'
                  : 'Stay the course. Do not open three new repos today.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
