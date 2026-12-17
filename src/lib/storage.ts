import type {
  ActiveSimulatorSession,
  AttemptRecord,
  FriendComparisonEntry,
  UserProfile,
} from '../types/exam';

const SCHEMA_VERSION = 1;

export const STORAGE_KEYS = {
  profile: 'apex:profile:v1',
  attempts: 'apex:attempts:v1',
  friends: 'apex:friends:v1',
  activeSimulator: 'apex:active-sim:v1',
} as const;

const DEFAULT_PROFILE: UserProfile = {
  version: SCHEMA_VERSION,
  nickname: 'Aspirant',
  totalXp: 0,
  muted: false,
};

function safeRead<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or disabled storage errors cleanly
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors
  }
}

export function loadProfile(): UserProfile {
  const stored = safeRead<Partial<UserProfile>>(STORAGE_KEYS.profile);
  if (!stored || stored.version !== SCHEMA_VERSION) {
    return { ...DEFAULT_PROFILE };
  }
  return {
    version: SCHEMA_VERSION,
    nickname:
      typeof stored.nickname === 'string' && stored.nickname.trim()
        ? stored.nickname.trim().slice(0, 32)
        : DEFAULT_PROFILE.nickname,
    totalXp:
      typeof stored.totalXp === 'number' && Number.isFinite(stored.totalXp) && stored.totalXp >= 0
        ? stored.totalXp
        : 0,
    muted: Boolean(stored.muted),
  };
}

export function saveProfile(profile: UserProfile): void {
  safeWrite(STORAGE_KEYS.profile, { ...profile, version: SCHEMA_VERSION });
}

interface VersionedArray<T> {
  version: number;
  items: T[];
}

export function loadAttempts(): AttemptRecord[] {
  const stored = safeRead<VersionedArray<AttemptRecord>>(STORAGE_KEYS.attempts);
  if (!stored || stored.version !== SCHEMA_VERSION || !Array.isArray(stored.items)) {
    return [];
  }
  return stored.items;
}

export function saveAttempts(items: AttemptRecord[]): void {
  safeWrite(STORAGE_KEYS.attempts, { version: SCHEMA_VERSION, items });
}

export function addAttempt(attempt: AttemptRecord): AttemptRecord[] {
  const existing = loadAttempts();
  const next = [attempt, ...existing];
  saveAttempts(next);
  return next;
}

export function getAttemptById(attemptId: string): AttemptRecord | undefined {
  return loadAttempts().find((a) => a.id === attemptId);
}

export function loadFriendComparisons(): FriendComparisonEntry[] {
  const stored = safeRead<VersionedArray<FriendComparisonEntry>>(STORAGE_KEYS.friends);
  if (!stored || stored.version !== SCHEMA_VERSION || !Array.isArray(stored.items)) {
    return [];
  }
  return stored.items;
}

export function saveFriendComparisons(items: FriendComparisonEntry[]): void {
  safeWrite(STORAGE_KEYS.friends, { version: SCHEMA_VERSION, items });
}

export function loadActiveSimulatorSession(): ActiveSimulatorSession | null {
  const stored = safeRead<{ version: number; session: ActiveSimulatorSession | null }>(
    STORAGE_KEYS.activeSimulator
  );
  if (!stored || stored.version !== SCHEMA_VERSION || !stored.session) {
    return null;
  }
  return stored.session;
}

export function saveActiveSimulatorSession(session: ActiveSimulatorSession | null): void {
  if (!session) {
    safeRemove(STORAGE_KEYS.activeSimulator);
    return;
  }
  safeWrite(STORAGE_KEYS.activeSimulator, { version: SCHEMA_VERSION, session });
}

export function resetAllData(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('apex:')) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    safeRemove(STORAGE_KEYS.profile);
    safeRemove(STORAGE_KEYS.attempts);
    safeRemove(STORAGE_KEYS.friends);
    safeRemove(STORAGE_KEYS.activeSimulator);
  }
}
