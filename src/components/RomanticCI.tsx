import { useState, useMemo } from 'react';
import { Play, Check, AlertTriangle, X, RefreshCw, Loader2, Copy, Clock, Pencil } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { runRomanticCI, getCIVerdict } from '../utils/romanticChecks';
import { generateSafeVersion } from '../utils/safeRewrite';
import type { CICheckResult, CIVerdict, PhysicalState, DetectedTerm } from '../types';

const DEFAULT_PHYSICAL: PhysicalState = {
  hasEaten: false,
  hasSlept: false,
  isHydrated: false,
  isNotOverheated: false,
  exCacheClean: false,
};

export function RomanticCI() {
  const [message, setMessage] = useState('');
  const [physical, setPhysical] = useLocalStorage<PhysicalState>('otteros-physical-state', DEFAULT_PHYSICAL);
  const [checking, setChecking] = useState(false);
  const [checks, setChecks] = useState<CICheckResult[] | null>(null);
  const [verdict, setVerdict] = useState<CIVerdict | null>(null);
  const [detectedTerms, setDetectedTerms] = useState<DetectedTerm[]>([]);
  const [safeRewrite, setSafeRewrite] = useState<ReturnType<typeof generateSafeVersion> | null>(null);
  const [editingSafe, setEditingSafe] = useState(false);
  const [editedSafeText, setEditedSafeText] = useState('');
  const [copied, setCopied] = useState(false);
  const [, setCooldownEnd] = useLocalStorage<number | null>('otteros-cooldown', null);
  const [showOutput, setShowOutput] = useState(true);

  const togglePhysical = (key: keyof PhysicalState) => {
    setPhysical((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const canRun = message.trim().length > 0 && !checking;

  const handleRunCI = () => {
    if (!canRun) return;
    setChecking(true);
    setChecks(null);
    setVerdict(null);
    setDetectedTerms([]);
    setSafeRewrite(null);
    setShowOutput(true);

    setTimeout(() => {
      const { checks: ciChecks, detectedTerms: terms } = runRomanticCI(message, physical);
      const v = getCIVerdict(ciChecks, terms);
      setChecks(ciChecks);
      setDetectedTerms(terms);
      setVerdict(v);
      setChecking(false);
    }, 1200);
  };

  const handleGenerateSafe = () => {
    const rewrite = generateSafeVersion(message);
    setSafeRewrite(rewrite);
    setEditedSafeText(rewrite.safeText);
    setEditingSafe(false);
  };

  const handleCopySafe = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const startCooldown = () => {
    setCooldownEnd(Date.now() + 12 * 60 * 60 * 1000);
  };

  const toggleLabels: { key: keyof PhysicalState; label: string }[] = [
    { key: 'hasEaten', label: 'I have eaten' },
    { key: 'hasSlept', label: 'I slept ≥ 6 hours' },
    { key: 'isHydrated', label: 'I am hydrated' },
    { key: 'isNotOverheated', label: 'I am not overheated' },
    { key: 'exCacheClean', label: 'No ex thoughts in 2h' },
  ];

  const highlightedMessage = useMemo(() => {
    if (detectedTerms.length === 0 || !message) return null;
    const lower = message.toLowerCase();
    const marks: { idx: number; len: number; tier: 'hard_fail' | 'warn' }[] = [];
    for (const dt of detectedTerms) {
      const idx = lower.indexOf(dt.term.toLowerCase());
      if (idx !== -1) marks.push({ idx, len: dt.term.length, tier: dt.tier });
    }
    marks.sort((a, b) => a.idx - b.idx);
    const segments: { text: string; className: string }[] = [];
    let cursor = 0;
    for (const m of marks) {
      if (m.idx < cursor) continue;
      if (m.idx > cursor) segments.push({ text: message.slice(cursor, m.idx), className: '' });
      segments.push({ text: message.slice(m.idx, m.idx + m.len), className: m.tier === 'hard_fail' ? 'term-hard-fail' : 'term-warn' });
      cursor = m.idx + m.len;
    }
    if (cursor < message.length) segments.push({ text: message.slice(cursor), className: '' });
    return segments;
  }, [message, detectedTerms]);

  const riskScore = verdict?.riskScore ?? 0;
  const ringRadius = 20;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (riskScore / 100) * ringCircumference;
  const ringColor = riskScore >= 70 ? '#de8a7a' : riskScore >= 40 ? '#cfa54a' : '#8ab493';

  return (
    <section>
      <h2 className="text-xs font-semibold text-cream-muted uppercase tracking-wider mb-3">
        Romantic CI
      </h2>

      <div className="card-panel p-5 space-y-4">
        {/* Pre-flight checks */}
        <div className="flex flex-wrap gap-1.5">
          {toggleLabels.map(({ key, label }) => (
            <button key={key} onClick={() => togglePhysical(key)}
              className={`text-[11px] px-2.5 py-1 rounded-lg font-medium transition-colors ${
                physical[key]
                  ? 'bg-kelp-400/8 text-kelp-400'
                  : 'bg-otter-700/40 text-cream-dim/40 hover:text-cream-dim/70'
              }`}
            >
              {physical[key] ? '✓' : '○'} {label}
            </button>
          ))}
        </div>

        {/* Message input */}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type or paste the message you plan to send..."
          className="w-full h-24 bg-otter-700/40 border-0 rounded-xl px-4 py-3 text-sm text-cream/80 placeholder:text-cream-dim/30 resize-none focus:outline-none focus:ring-1 focus:ring-river-400/30"
        />

        {/* Actions row */}
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={handleRunCI} disabled={!canRun}
            className="flex items-center gap-2 px-4 py-2.5 bg-river-400 text-otter-900 rounded-xl text-[13px] font-semibold hover:bg-river-300 transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
          >
            {checking ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />}
            Run Romantic CI
          </button>

          {!canRun && message.trim() && !checking && (
            <span className="text-[11px] text-cream-dim/60 italic">
              Pre-flight checks recommended but not required
            </span>
          )}

          {verdict && verdict.verdict !== 'pass' && (
            <button onClick={handleGenerateSafe}
              className="flex items-center gap-2 px-4 py-2.5 bg-sun-400/10 border border-sun-400/15 rounded-xl text-sun-400 text-[13px] font-semibold hover:bg-sun-400/20 transition-colors"
            >
              <RefreshCw size={15} /> Generate safe version
            </button>
          )}
        </div>

        {/* CI output — collapsible */}
        {(checking || checks) && (
          <div className="space-y-3">
            {/* Collapse toggle when results exist */}
            {checks && (
              <button onClick={() => setShowOutput(!showOutput)}
                className="text-[11px] text-cream-dim/60 hover:text-cream-muted transition-colors font-medium"
              >
                {showOutput ? '− Hide CI output' : '+ Show CI output'}
              </button>
            )}

            {showOutput && (
              <>
                {/* Verdict banner */}
                {verdict && (
                  <div className="verdict-banner">
                    <div className={`rounded-xl p-4 ${
                      verdict.verdict === 'pass' ? 'bg-kelp-400/5 border border-kelp-400/15' :
                      verdict.verdict === 'warn' ? 'bg-sun-400/5 border border-sun-400/15' :
                      'bg-coral-400/5 border border-coral-400/15'
                    }`}>
                      <div className="flex items-start gap-3 flex-wrap sm:flex-nowrap">
                        <div className="flex-shrink-0 relative w-12 h-12 flex items-center justify-center">
                          <svg width="48" height="48" viewBox="0 0 48 48">
                            <circle cx="24" cy="24" r={ringRadius} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="3" />
                            <circle cx="24" cy="24" r={ringRadius} fill="none" stroke={ringColor} strokeWidth="3"
                              strokeLinecap="round" strokeDasharray={ringCircumference} strokeDashoffset={ringOffset}
                              className="risk-ring" />
                          </svg>
                          <span className="absolute text-[13px] font-bold" style={{ color: ringColor }}>{riskScore}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`font-bold text-sm ${
                              verdict.verdict === 'pass' ? 'text-kelp-400' : verdict.verdict === 'warn' ? 'text-sun-400' : 'text-coral-400'
                            }`}>
                              {verdict.verdict === 'pass' ? '✓ PASS' : verdict.verdict === 'warn' ? '⚠ WARNING' : '✗ BUILD FAILED'}
                            </span>
                            <span className="text-meta text-cream-dim">Risk {riskScore}/100</span>
                          </div>
                          <p className="text-[13px] text-cream/70 mt-1">{verdict.summary}</p>
                          {verdict.hardFails.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {verdict.hardFails.map((term) => (
                                <span key={term} className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-coral-400/8 text-coral-400">
                                  "{term}"
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Highlighted message */}
                {highlightedMessage && (
                  <div className="bg-otter-700/30 rounded-xl p-3">
                    <span className="text-meta text-cream-dim uppercase tracking-wider block mb-1.5">Analyzed Message</span>
                    <p className="text-sm text-cream/80 leading-relaxed whitespace-pre-wrap break-words">
                      {highlightedMessage.map((s, i) =>
                        s.className ? (
                          <span key={i} className={s.className} title="Risky term">{s.text}</span>
                        ) : (
                          <span key={i}>{s.text}</span>
                        )
                      )}
                    </p>
                    <div className="flex gap-4 mt-1.5 text-[10px] text-cream-dim/50">
                      <span className="flex items-center gap-1"><span className="w-2.5 h-0.5 bg-coral-400/40 rounded-full" /> Hard fail</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-0.5 bg-sun-400/35 rounded-full" /> Warning</span>
                    </div>
                  </div>
                )}

                {/* Check results */}
                {checks && (
                  <div className="bg-otter-700/30 rounded-xl p-3 space-y-1">
                    {checks.map((r) => (
                      <div key={r.name} className="flex items-center gap-2">
                        {r.status === 'pass' ? <Check size={13} className="text-kelp-400 shrink-0" /> :
                         r.status === 'warn' ? <AlertTriangle size={13} className="text-sun-400 shrink-0" /> :
                         <X size={13} className="text-coral-400 shrink-0" />}
                        <span className="text-[11px] text-cream-muted font-medium w-36 shrink-0">{r.name}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                          r.status === 'pass' ? 'text-kelp-400 bg-kelp-400/5' :
                          r.status === 'warn' ? 'text-sun-400 bg-sun-400/5' :
                          'text-coral-400 bg-coral-400/5'
                        }`}>{r.status.toUpperCase()}</span>
                        <span className="text-[11px] text-cream-dim/70 ml-1">{r.message}</span>
                      </div>
                    ))}

                    {verdict && verdict.recommendations.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-shell-400/5">
                        <span className="text-meta text-cream-dim uppercase tracking-wider block mb-1">Recommendations</span>
                        <ul className="space-y-0.5">
                          {verdict.recommendations.map((rec, i) => (
                            <li key={i} className="text-[12px] text-cream-muted flex items-start gap-1.5">
                              <span className="text-river-400/60 mt-[3px]">›</span> {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Safe rewrite diff */}
                {safeRewrite && (
                  <div className="bg-otter-700/30 rounded-xl p-3 space-y-3">
                    <span className="text-meta text-cream-dim uppercase tracking-wider block">Safe Rewrite</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-coral-400/3 rounded-xl p-3">
                        <span className="text-[10px] text-coral-400/60 uppercase tracking-wider block mb-1.5 font-semibold">Original</span>
                        {safeRewrite.changes.filter((c) => c.type === 'remove').map((c, i) => (
                          <p key={i} className="text-sm text-cream/60 line-through decoration-coral-400/25">{c.text}</p>
                        ))}
                      </div>
                      <div className="bg-kelp-400/3 rounded-xl p-3">
                        <span className="text-[10px] text-kelp-400/60 uppercase tracking-wider block mb-1.5 font-semibold">Safe Version</span>
                        {editingSafe ? (
                          <textarea value={editedSafeText} onChange={(e) => setEditedSafeText(e.target.value)}
                            className="w-full h-20 bg-otter-800/40 border border-kelp-400/15 rounded-lg px-3 py-2 text-sm text-kelp-300 resize-none focus:outline-none" autoFocus />
                        ) : (
                          <p className="text-sm text-kelp-300 leading-relaxed">{editedSafeText || safeRewrite.safeText}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <button onClick={() => handleCopySafe(editedSafeText || safeRewrite.safeText)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-kelp-400/8 border border-kelp-400/15 rounded-lg text-kelp-400 text-[12px] font-semibold hover:bg-kelp-400/15 transition-colors">
                        {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                      </button>
                      {!editingSafe ? (
                        <button onClick={() => { setEditingSafe(true); setEditedSafeText(safeRewrite.safeText); }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-river-400/8 border border-river-400/12 rounded-lg text-river-400 text-[12px] font-semibold hover:bg-river-400/15 transition-colors">
                          <Pencil size={12} /> Edit
                        </button>
                      ) : (
                        <button onClick={() => setEditingSafe(false)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-river-400/8 border border-river-400/12 rounded-lg text-river-400 text-[12px] font-semibold hover:bg-river-400/15 transition-colors">
                          <Check size={12} /> Done
                        </button>
                      )}
                      <button onClick={() => { startCooldown(); handleCopySafe(editedSafeText || safeRewrite.safeText); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-coral-400/8 border border-coral-400/12 rounded-lg text-coral-400 text-[12px] font-semibold hover:bg-coral-400/15 transition-colors">
                        <Clock size={12} /> Cooldown 12h
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
