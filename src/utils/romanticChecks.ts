import type { CICheckResult, CIVerdict, DetectedTerm, PhysicalState } from '../types';

// ---- HARD-FAIL lifetime-projection terms ----
const HARD_FAIL_ZH = ['一辈子', '永远', '结婚', '命运', '婚姻'];
const HARD_FAIL_EN = ['forever', 'soulmate'];

// ---- Warn-level future-projection terms ----
const WARN_FUTURE_ZH = ['以后', '未来', '家', '孩子', '归宿', '灵魂伴侣', '唯一', '注定'];
const WARN_FUTURE_EN = ['marriage', 'future', 'home', 'destiny', 'children', 'always', 'the one'];

const EX_REFERENCES_ZH = ['前任', '前女友'];
const EX_REFERENCES_EN = ['my ex', 'ex '];

const EMOTIONAL_OVERCOMMIT_ZH = [
  '我从未如此', '我不能没有你', '你是我的全部',
  '我已经想过很多', '我觉得我们很特别',
];
const EMOTIONAL_OVERCOMMIT_EN = [
  'i have never felt this way', 'i cannot live without you',
  'you are everything', 'we are meant to be',
];

const LOW_PRESSURE_ZH = [
  '要不要一起吃饭', '要不要喝杯咖啡', '下次一起散步',
  '和你聊天挺舒服', '下次还想约你', '我挺喜欢和你待在一起',
  '一起吃饭', '喝杯咖啡', '一起散步', '聊聊天',
  '要不要出来', '有空吗', '下次一起',
];
const LOW_PRESSURE_EN = [
  'would you like to get coffee', 'want to have dinner',
  'i enjoy talking with you', 'i would like to see you again',
  'get coffee', 'have dinner', 'go for a walk',
  'grab a drink', 'catch up',
];

function findTerms(text: string, terms: string[], tier: 'hard_fail' | 'warn'): DetectedTerm[] {
  const lower = text.toLowerCase();
  const found: DetectedTerm[] = [];
  for (const t of terms) {
    const idx = lower.indexOf(t.toLowerCase());
    if (idx !== -1) {
      found.push({ term: t, tier, position: idx });
    }
  }
  return found;
}

function containsAny(text: string, terms: string[]): boolean {
  const lower = text.toLowerCase();
  return terms.some((t) => lower.includes(t.toLowerCase()));
}

export function runRomanticCI(
  message: string,
  state: PhysicalState
): { checks: CICheckResult[]; detectedTerms: DetectedTerm[] } {
  const checks: CICheckResult[] = [];
  const allDetected: DetectedTerm[] = [];
  const lines = message.split('\n').filter((l) => l.trim().length > 0);

  // A. Message length
  if (lines.length > 5) {
    checks.push({
      name: 'message-length',
      status: 'fail',
      message: `Message is ${lines.length} lines. Maximum allowed is 5.`,
    });
  } else {
    checks.push({
      name: 'message-length',
      status: 'pass',
      message: `Message length OK (${lines.length} lines).`,
    });
  }

  // B. Hard-fail lifetime projection
  const hardFailZH = findTerms(message, HARD_FAIL_ZH, 'hard_fail');
  const hardFailEN = findTerms(message, HARD_FAIL_EN, 'hard_fail');
  const hardFails = [...hardFailZH, ...hardFailEN];
  allDetected.push(...hardFails);

  // C. Warn-level future projection
  const warnFutureZH = findTerms(message, WARN_FUTURE_ZH, 'warn');
  const warnFutureEN = findTerms(message, WARN_FUTURE_EN, 'warn');
  const warnFutures = [...warnFutureZH, ...warnFutureEN];
  allDetected.push(...warnFutures);

  // Combined future-projection check
  if (hardFails.length > 0) {
    checks.push({
      name: 'future-projection',
      status: 'fail',
      message: `Hard-fail lifetime projection: ${hardFails.map((d) => d.term).join(', ')}. These terms are automatic fails.`,
    });
  } else if (warnFutures.length > 0) {
    checks.push({
      name: 'future-projection',
      status: 'warn',
      message: `Future projection detected: ${warnFutures.map((d) => d.term).join(', ')}.`,
    });
  } else {
    checks.push({
      name: 'future-projection',
      status: 'pass',
      message: 'No future projection detected.',
    });
  }

  // D. Ex reference
  const allEx = [...EX_REFERENCES_ZH, ...EX_REFERENCES_EN];
  const detectedEx = findTerms(message, allEx, 'hard_fail');
  allDetected.push(...detectedEx);
  if (detectedEx.length > 0) {
    checks.push({
      name: 'ex-reference',
      status: 'fail',
      message: 'References to ex detected. Cease immediately.',
    });
  } else {
    checks.push({
      name: 'ex-reference',
      status: 'pass',
      message: 'No ex references detected.',
    });
  }

  // E. Emotional overcommitment
  const allOver = [...EMOTIONAL_OVERCOMMIT_ZH, ...EMOTIONAL_OVERCOMMIT_EN];
  const detectedOver = findTerms(message, allOver, 'warn');
  allDetected.push(...detectedOver);
  if (detectedOver.length > 0) {
    checks.push({
      name: 'emotional-overcommit',
      status: 'warn',
      message: 'Emotional overcommitment detected. Reduce payload.',
    });
  } else {
    checks.push({
      name: 'emotional-overcommit',
      status: 'pass',
      message: 'Emotional payload within acceptable range.',
    });
  }

  // F. Physical state
  const physicalIssues: string[] = [];
  if (!state.hasEaten) physicalIssues.push('Has not eaten');
  if (!state.hasSlept) physicalIssues.push('Slept less than 6 hours');
  if (!state.isHydrated) physicalIssues.push('Dehydrated');
  if (!state.isNotOverheated) physicalIssues.push('Overheated');
  if (physicalIssues.length > 0) {
    checks.push({
      name: 'physical-state',
      status: 'fail',
      message: `Biological prerequisites not met: ${physicalIssues.join('; ')}.`,
    });
  } else {
    checks.push({
      name: 'physical-state',
      status: 'pass',
      message: 'Biological prerequisites met.',
    });
  }

  // G. Ex-cache state
  if (!state.exCacheClean) {
    checks.push({
      name: 'ex-cache',
      status: 'fail',
      message: 'Ex-cache is not clean. Thought about ex in last 2 hours.',
    });
  } else {
    checks.push({
      name: 'ex-cache',
      status: 'pass',
      message: 'Ex-cache clean.',
    });
  }

  // H. Low-pressure invitation
  const allLow = [...LOW_PRESSURE_ZH, ...LOW_PRESSURE_EN];
  if (containsAny(message, allLow)) {
    checks.push({
      name: 'low-pressure-signal',
      status: 'pass',
      message: 'Low-pressure invitation detected. Otter may proceed.',
    });
  } else {
    checks.push({
      name: 'low-pressure-signal',
      status: 'warn',
      message: 'No clear low-pressure invitation detected. Consider adding a concrete plan.',
    });
  }

  return { checks, detectedTerms: allDetected };
}

export function computeRiskScore(
  checks: CICheckResult[],
  _detectedTerms: DetectedTerm[]
): number {
  // Weighted risk score: 0 = perfectly safe, 100 = do not send under any circumstances
  let score = 0;

  for (const c of checks) {
    if (c.status === 'pass') continue;
    switch (c.name) {
      case 'future-projection':
        score += c.status === 'fail' ? 25 : 12;
        break;
      case 'ex-reference':
        score += 30;
        break;
      case 'message-length':
        score += c.status === 'fail' ? 15 : 0;
        break;
      case 'emotional-overcommit':
        score += 8;
        break;
      case 'physical-state':
        score += 20;
        break;
      case 'ex-cache':
        score += 15;
        break;
      case 'low-pressure-signal':
        score += 5;
        break;
    }
  }

  return Math.min(100, Math.max(0, score));
}

export function getCIVerdict(
  checks: CICheckResult[],
  detectedTerms: DetectedTerm[]
): CIVerdict {
  const hasFail = checks.some((r) => r.status === 'fail');
  const hasWarn = checks.some((r) => r.status === 'warn');
  const riskScore = computeRiskScore(checks, detectedTerms);
  const hardFails = detectedTerms.filter((d) => d.tier === 'hard_fail').map((d) => d.term);

  if (hasFail) {
    return {
      verdict: 'fail',
      riskScore,
      summary:
        'Build failed. Otter is hungry, sleep-deprived, overheated, or attempting to submit a lifetime commitment proposal.',
      recommendations: [
        'Eat something',
        'Drink water',
        'Shower',
        'Sleep',
        'Wait 12 hours',
        'Reduce message length',
        'Remove future planning language',
        'Send a concrete invitation instead',
      ],
      hardFails,
      detectedTerms,
    };
  }

  if (hasWarn) {
    return {
      verdict: 'warn',
      riskScore,
      summary:
        'Message contains early-stage projection. Reduce emotional payload.',
      recommendations: [
        'Reduce message length',
        'Remove future planning language',
        'Replace emotional overcommitment with a concrete invitation',
        'Consider waiting a few hours before sending',
      ],
      hardFails,
      detectedTerms,
    };
  }

  return {
    verdict: 'pass',
    riskScore,
    summary: 'Low-pressure signal detected. Otter may extend one paw.',
    recommendations: [],
    hardFails: [],
    detectedTerms,
  };
}

export function isEnglishMessage(message: string): boolean {
  const englishRatio = message
    .split('')
    .filter((c) => /[a-zA-Z]/.test(c)).length;
  const chineseRatio = message
    .split('')
    .filter((c) => /[一-鿿]/.test(c)).length;
  return englishRatio > chineseRatio;
}
