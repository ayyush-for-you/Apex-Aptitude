import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { soundEngine } from '../lib/audio';
import {
  addAttempt,
  loadActiveSimulatorSession,
  loadAttempts,
  loadFriendComparisons,
  loadProfile,
  resetAllData,
  saveActiveSimulatorSession,
  saveFriendComparisons,
  saveProfile,
} from '../lib/storage';
import type {
  ActiveSimulatorSession,
  AttemptRecord,
  FriendComparisonEntry,
  UserProfile,
} from '../types/exam';

interface AppStateContextValue {
  profile: UserProfile;
  attempts: AttemptRecord[];
  friends: FriendComparisonEntry[];
  activeSimulator: ActiveSimulatorSession | null;
  setNickname: (name: string) => void;
  toggleMuted: () => void;
  recordAttempt: (attempt: AttemptRecord) => void;
  addFriendComparison: (entry: FriendComparisonEntry) => void;
  removeFriendComparison: (id: string) => void;
  setActiveSimulator: (session: ActiveSimulatorSession | null) => void;
  resetAll: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => loadAttempts());
  const [friends, setFriends] = useState<FriendComparisonEntry[]>(() => loadFriendComparisons());
  const [activeSimulator, setActiveSimulatorState] = useState<ActiveSimulatorSession | null>(() =>
    loadActiveSimulatorSession()
  );

  useEffect(() => {
    soundEngine.setMuted(profile.muted);
  }, [profile.muted]);

  const setNickname = useCallback((name: string) => {
    const cleaned = name.trim().slice(0, 32) || 'Aspirant';
    setProfile((prev) => {
      const next = { ...prev, nickname: cleaned };
      saveProfile(next);
      return next;
    });
  }, []);

  const toggleMuted = useCallback(() => {
    setProfile((prev) => {
      const next = { ...prev, muted: !prev.muted };
      saveProfile(next);
      soundEngine.setMuted(next.muted);
      if (!next.muted) {
        soundEngine.playClick();
      }
      return next;
    });
  }, []);

  const recordAttempt = useCallback((attempt: AttemptRecord) => {
    setAttempts(() => addAttempt(attempt));
    setProfile((prev) => {
      const next = { ...prev, totalXp: prev.totalXp + attempt.xpEarned };
      saveProfile(next);
      return next;
    });
  }, []);

  const addFriendComparison = useCallback((entry: FriendComparisonEntry) => {
    setFriends((prev) => {
      const filtered = prev.filter((item) => item.code !== entry.code);
      const next = [entry, ...filtered];
      saveFriendComparisons(next);
      return next;
    });
  }, []);

  const removeFriendComparison = useCallback((id: string) => {
    setFriends((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveFriendComparisons(next);
      return next;
    });
  }, []);

  const setActiveSimulator = useCallback((session: ActiveSimulatorSession | null) => {
    saveActiveSimulatorSession(session);
    setActiveSimulatorState(session);
  }, []);

  const resetAll = useCallback(() => {
    resetAllData();
    const freshProfile = loadProfile();
    setProfile(freshProfile);
    setAttempts([]);
    setFriends([]);
    setActiveSimulatorState(null);
    soundEngine.setMuted(freshProfile.muted);
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        profile,
        attempts,
        friends,
        activeSimulator,
        setNickname,
        toggleMuted,
        recordAttempt,
        addFriendComparison,
        removeFriendComparison,
        setActiveSimulator,
        resetAll,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return ctx;
}
