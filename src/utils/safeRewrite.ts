import { isEnglishMessage } from './romanticChecks';
import type { SafeRewriteResult, RewriteChange } from '../types';

export function generateSafeVersion(message: string): SafeRewriteResult {
  const isEnglish = isEnglishMessage(message);

  if (isEnglish) {
    const safeText = 'I enjoy talking with you. Would you like to get coffee sometime?';
    const lines = message.split('\n').filter((l) => l.trim().length > 0);
    const changes: RewriteChange[] = lines.map((line) => ({
      type: 'remove' as const,
      text: line.trim(),
    }));
    changes.push({ type: 'add', text: safeText });
    return { safeText, changes };
  }

  const safeText = '我发现和你聊天挺舒服的。下次要不要一起吃个饭？';
  const lines = message.split('\n').filter((l) => l.trim().length > 0);
  const changes: RewriteChange[] = lines.map((line) => ({
    type: 'remove' as const,
    text: line.trim(),
  }));
  changes.push({ type: 'add', text: safeText });
  return { safeText, changes };
}
