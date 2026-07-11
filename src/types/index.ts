export interface SystemStatusItem {
  id: string;
  label: string;
  value: number;
  unit: string;
  interpretation: string;
  icon: string;
  severity: 'ok' | 'warn' | 'crit';
}

export interface Process {
  id: string;
  name: string;
  status: 'running' | 'suspended' | 'completed' | 'background' | 'blocked' | 'idle';
  cpu: number;
  memory: number;
  priority: number;
}

export interface CICheckResult {
  name: string;
  status: 'pass' | 'warn' | 'fail';
  message: string;
}

export interface DetectedTerm {
  term: string;
  tier: 'hard_fail' | 'warn';
  // approximate character offset in the original message
  position: number;
}

export interface CIVerdict {
  verdict: 'pass' | 'warn' | 'fail';
  riskScore: number;
  summary: string;
  recommendations: string[];
  hardFails: string[];
  detectedTerms: DetectedTerm[];
}

export interface PhysicalState {
  hasEaten: boolean;
  hasSlept: boolean;
  isHydrated: boolean;
  isNotOverheated: boolean;
  exCacheClean: boolean;
}

export interface Incident {
  id: string;
  timestamp: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
}

export interface MissionTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Toast {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warn' | 'error';
}

export interface SafeRewriteResult {
  safeText: string;
  changes: RewriteChange[];
}

export interface RewriteChange {
  type: 'remove' | 'add';
  text: string;
}
