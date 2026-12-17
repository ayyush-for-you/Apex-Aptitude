import type { Question } from '../types/exam';

function splitSentences(text: string): string[] {
  const parts: string[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '.' || ch === '!' || ch === '?') {
      const prev = i > 0 ? text[i - 1] : '';
      const next = i + 1 < text.length ? text[i + 1] : '';
      const afterNext = i + 2 < text.length ? text[i + 2] : '';
      // Do not split on decimal numbers like 0.8 or 35.2%
      if (ch === '.' && /\d/.test(prev) && /\d/.test(next)) {
        continue;
      }
      if (!next || (/\s/.test(next) && /[A-Z0-9(₹$"[]/i.test(afterNext))) {
        const slice = text.slice(start, i + 1).trim();
        if (slice) parts.push(slice);
        start = i + 1;
      }
    }
  }
  const tail = text.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

function firstClause(sentence: string): string {
  // Split at the first comma, semicolon, or major reasoning operator (=, =>, ->)
  const delimiters = [',', ';', '⇒', '→', '='];
  let earliest = -1;
  for (const delim of delimiters) {
    const idx = sentence.indexOf(delim);
    if (idx > 0 && (earliest === -1 || idx < earliest)) {
      earliest = idx;
    }
  }
  if (earliest > 0) {
    return sentence.slice(0, earliest).trim();
  }
  return sentence.replace(/[.!?]+$/, '').trim();
}

export function extractCoreAnswerTokens(correctOption: string): string[] {
  const raw = correctOption.replace(/^[A-D]\)\s*/i, '').trim();
  const tokens = new Set<string>();
  if (raw.length >= 2) tokens.add(raw.toLowerCase());

  const strippedCurrency = raw.replace(/^[₹$+-]/, '').trim();
  if (strippedCurrency.length >= 2) tokens.add(strippedCurrency.toLowerCase());

  // Strip trailing unit words (kg, m, years, watches, units, km/hr, million, crores, profit, loss, increase, decrease)
  const noUnit = strippedCurrency
    .replace(
      /\s+(?:kg|m|km\/hr|km|years?|yrs?|days?|watches|units|million|crores?|profit|loss|increase|decrease)$/i,
      ''
    )
    .trim();
  if (noUnit.length >= 2) tokens.add(noUnit.toLowerCase());

  // Also strip commas from formatted numbers (e.g. "1,40,000" -> "140000")
  const noCommas = noUnit.replace(/,/g, '');
  if (noCommas.length >= 2 && /^\d+(?:\.\d+)?%?$/.test(noCommas)) {
    tokens.add(noCommas.toLowerCase());
  }

  return Array.from(tokens);
}

export function hintRevealsAnswer(hint: string, question: Question): boolean {
  const correctOpt = question.options[question.correctIndex] ?? '';
  const hintLower = hint.toLowerCase();
  const hintNoCommas = hintLower.replace(/,/g, '');

  const answerTokens = extractCoreAnswerTokens(correctOpt);
  for (const tok of answerTokens) {
    // Only treat pure numbers/short tokens as leaks if they match as standalone tokens
    if (/^[\d.%]+$/.test(tok)) {
      const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const numRe = new RegExp(`(?:^|[^\\d.])${escaped}(?:$|[^\\d])`);
      if (numRe.test(hintLower) || numRe.test(hintNoCommas)) {
        return true;
      }
    } else if (tok.length >= 2) {
      const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const wordRe = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
      if (wordRe.test(hintLower)) {
        return true;
      }
    }
  }
  return false;
}

export function getLogicSparkHint(shortcut: string, question: Question): string {
  const cleaned = shortcut.trim();
  if (!cleaned) {
    return 'Break the problem into its core ratio or equation first.';
  }

  const sentences = splitSentences(cleaned);
  const first = sentences[0] ?? cleaned;

  let candidate = sentences.length <= 1 ? firstClause(first) : first;

  // Never allow the final answer token or post-arrow conclusion inside the spark
  if (candidate.includes('⇒') || candidate.includes('→') || hintRevealsAnswer(candidate, question)) {
    candidate = firstClause(first);
  }

  // If the first clause before '=' still contains the answer, step back before '=' or ':'
  if (hintRevealsAnswer(candidate, question)) {
    const colonIdx = candidate.indexOf(':');
    if (colonIdx > 0) {
      const beforeColon = candidate.slice(0, colonIdx).trim();
      if (beforeColon && !hintRevealsAnswer(beforeColon, question)) {
        candidate = beforeColon;
      }
    }
  }

  if (!candidate || hintRevealsAnswer(candidate, question)) {
    return 'Focus on the relationship between the given quantities before solving.';
  }

  return candidate;
}
