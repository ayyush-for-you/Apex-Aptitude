import type { ChallengePayload } from '../types/exam';

const CODE_PREFIX = 'APEX1';

function fnv1aChecksum(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0').slice(0, 6);
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64url: string): string {
  const base64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeChallengeCode(payload: ChallengePayload): string {
  const normalized: ChallengePayload = {
    setId: payload.setId,
    score: Math.max(0, Math.min(80, Math.round(payload.score))),
    seconds: Math.max(0, Math.round(payload.seconds)),
    bosses: Math.max(0, Math.min(8, Math.round(payload.bosses))),
    maxStreak: Math.max(0, Math.min(80, Math.round(payload.maxStreak))),
    name: (payload.name || 'Student').trim().slice(0, 32) || 'Student',
    version: 1,
  };
  const encoded = toBase64Url(JSON.stringify(normalized));
  const checksum = fnv1aChecksum(encoded);
  return `${CODE_PREFIX}.${encoded}.${checksum}`;
}

export type DecodeChallengeResult =
  | { ok: true; payload: ChallengePayload }
  | { ok: false; error: string };

export function decodeChallengeCode(rawInput: string): DecodeChallengeResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Paste a challenge code first.' };
  }

  const parts = trimmed.split('.');
  if (parts.length !== 3 || parts[0] !== CODE_PREFIX) {
    return { ok: false, error: 'Invalid challenge code format.' };
  }

  const [, encoded, checksum] = parts;
  if (!encoded || !checksum || fnv1aChecksum(encoded) !== checksum.toLowerCase()) {
    return { ok: false, error: 'Challenge code checksum mismatch.' };
  }

  try {
    const jsonText = fromBase64Url(encoded);
    const parsed = JSON.parse(jsonText) as Partial<ChallengePayload>;
    if (
      typeof parsed.setId !== 'string' ||
      !parsed.setId.trim() ||
      typeof parsed.score !== 'number' ||
      !Number.isFinite(parsed.score) ||
      parsed.score < 0 ||
      parsed.score > 80 ||
      typeof parsed.seconds !== 'number' ||
      !Number.isFinite(parsed.seconds) ||
      parsed.seconds < 0 ||
      typeof parsed.bosses !== 'number' ||
      !Number.isFinite(parsed.bosses) ||
      parsed.bosses < 0 ||
      parsed.bosses > 8 ||
      typeof parsed.maxStreak !== 'number' ||
      !Number.isFinite(parsed.maxStreak) ||
      parsed.maxStreak < 0 ||
      typeof parsed.name !== 'string' ||
      !parsed.name.trim() ||
      parsed.version !== 1
    ) {
      return { ok: false, error: 'Challenge code fields are incomplete or out of range.' };
    }

    return {
      ok: true,
      payload: {
        setId: parsed.setId,
        score: parsed.score,
        seconds: parsed.seconds,
        bosses: parsed.bosses,
        maxStreak: parsed.maxStreak,
        name: parsed.name.trim().slice(0, 32),
        version: 1,
      },
    };
  } catch {
    return { ok: false, error: 'Could not decode challenge code.' };
  }
}
