import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  ShieldCheck,
  Swords,
  Timer,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PressButton } from '../components/PressButton';
import { SlideToConfirm } from '../components/SlideToConfirm';
import { useAppState } from '../context/AppStateContext';
import { getMockSetById, MOCK_SETS } from '../data/sets';
import { soundEngine } from '../lib/audio';
import { decodeChallengeCode } from '../lib/challengeCode';
import { formatDateShort, formatDurationVerbose, formatSecondsMMSS } from '../lib/format';
import { getLevelFromTotalXp, getRankForLevel } from '../lib/scoring';
import type { ExamMode } from '../types/exam';

export function LobbyPage() {
  const navigate = useNavigate();
  const { profile, attempts, activeSimulator, setActiveSimulator, addFriendComparison } =
    useAppState();

  const [selectedSetId, setSelectedSetId] = useState<string>(MOCK_SETS[0]?.id ?? '');
  const [selectedMode, setSelectedMode] = useState<ExamMode>('overdrive');

  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [comparedResult, setComparedResult] = useState<{
    code: string;
    setTitle: string;
    friendName: string;
    friendScore: number;
    friendSeconds: number;
    friendBosses: number;
    friendStreak: number;
    myBestScore: number | null;
    myBestSeconds: number | null;
    myBestBosses: number | null;
    myBestStreak: number | null;
  } | null>(null);

  const selectedSet = getMockSetById(selectedSetId) ?? MOCK_SETS[0];
  const { level } = getLevelFromTotalXp(profile.totalXp);
  const rank = getRankForLevel(level);

  const bestBySet = useMemo(() => {
    const map = new Map<string, { score: number; count: number }>();
    for (const attempt of attempts) {
      const prev = map.get(attempt.setId);
      if (!prev) {
        map.set(attempt.setId, { score: attempt.score, count: 1 });
      } else {
        map.set(attempt.setId, {
          score: Math.max(prev.score, attempt.score),
          count: prev.count + 1,
        });
      }
    }
    return map;
  }, [attempts]);

  const overallBest = attempts.reduce((max, a) => Math.max(max, a.score), 0);

  const activeSimSet = activeSimulator ? getMockSetById(activeSimulator.setId) : undefined;
  const activeSimRemainingSec = activeSimulator
    ? Math.max(0, Math.floor((activeSimulator.endTimestamp - Date.now()) / 1000))
    : 0;
  const activeSimAnsweredCount = activeSimulator ? Object.keys(activeSimulator.answers).length : 0;

  const handleStart = () => {
    if (!selectedSet) return;
    soundEngine.playClick();
    if (selectedMode === 'simulator') {
      setActiveSimulator(null);
    }
    navigate(`/arena/${selectedSet.id}?mode=${selectedMode}`);
  };

  const handleCompareCode = (e: React.FormEvent) => {
    e.preventDefault();
    const res = decodeChallengeCode(codeInput);
    if (!res.ok) {
      setCodeError(res.error);
      setComparedResult(null);
      return;
    }
    setCodeError(null);
    const payload = res.payload;
    const setObj = getMockSetById(payload.setId);
    const myAttempts = attempts.filter((a) => a.setId === payload.setId);
    const myBest = myAttempts.reduce<(typeof myAttempts)[0] | null>((best, curr) => {
      if (!best) return curr;
      if (curr.score > best.score) return curr;
      if (curr.score === best.score && curr.totalSeconds < best.totalSeconds) return curr;
      return best;
    }, null);

    addFriendComparison({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      addedAt: new Date().toISOString(),
      code: codeInput.trim(),
      payload,
    });

    setComparedResult({
      code: codeInput.trim(),
      setTitle: setObj?.title ?? payload.setId,
      friendName: payload.name,
      friendScore: payload.score,
      friendSeconds: payload.seconds,
      friendBosses: payload.bosses,
      friendStreak: payload.maxStreak,
      myBestScore: myBest ? myBest.score : null,
      myBestSeconds: myBest ? myBest.totalSeconds : null,
      myBestBosses: myBest ? myBest.bossesCleared : null,
      myBestStreak: myBest ? myBest.maxStreak : null,
    });
  };

  return (
    <div className="space-y-6">
      {/* Hero Header Section */}
      <section className="liquid-glass-panel rounded-[32px] p-6 sm:p-8">
        <div className="animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <span className="liquid-glass inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-xs font-medium text-white/90">
            <Timer className="h-3 w-3 text-white/80" />
            <span>80 MCQs | 120 Minutes | No Negative Marking</span>
          </span>
        </div>

        <div
          className="animate-fade-up mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
          style={{ animationDelay: '0.25s' }}
        >
          <div className="space-y-2">
            <p className="text-sm text-white/60">Choose a mock set and mode</p>
            <h1 className="text-[28px] font-normal leading-tight tracking-tight text-white sm:text-[34px]">
              Full-length aptitude mock tests
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-white/75">
              Practice in timed game mode with instant shortcut feedback or under real 120-minute exam conditions.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:shrink-0">
            <div className="liquid-glass rounded-2xl px-4 py-3">
              <div className="text-[11px] font-medium text-white/50">Sets</div>
              <div className="mt-1 font-mono text-lg font-medium text-white">{MOCK_SETS.length}</div>
            </div>
            <div className="liquid-glass rounded-2xl px-4 py-3">
              <div className="text-[11px] font-medium text-white/50">Attempts</div>
              <div className="mt-1 font-mono text-lg font-medium text-white">{attempts.length}</div>
            </div>
            <div className="liquid-glass rounded-2xl px-4 py-3">
              <div className="text-[11px] font-medium text-white/50">Best Score</div>
              <div className="mt-1 font-mono text-lg font-medium text-[#FCD34D]">
                {attempts.length > 0 ? `${overallBest}/80` : '0/80'}
              </div>
            </div>
            <div className="liquid-glass rounded-2xl px-4 py-3">
              <div className="text-[11px] font-medium text-white/50">Rank</div>
              <div className="mt-1 text-sm font-medium text-white">{rank}</div>
            </div>
          </div>
        </div>
      </section>

      {activeSimulator && activeSimSet && (
        <section
          aria-label="In-progress simulator attempt"
          className="liquid-glass-selected flex flex-wrap items-center justify-between gap-4 rounded-[28px] p-5"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-[#FCD34D]">
              <Clock className="h-4 w-4" />
              <span>Simulator attempt in progress</span>
            </div>
            <p className="text-sm font-medium text-white">
              {activeSimSet.title}: {activeSimAnsweredCount} of {activeSimSet.totalQuestions}{' '}
              answered, <span className="font-mono">{formatSecondsMMSS(activeSimRemainingSec)}</span>{' '}
              remaining
            </p>
          </div>
          <div className="flex items-center gap-3">
            <PressButton
              type="button"
              variant="secondary"
              onClick={() => setActiveSimulator(null)}
            >
              <Trash2 className="h-4 w-4" />
              <span>Discard</span>
            </PressButton>
            <PressButton
              type="button"
              variant="primary"
              onClick={() => navigate(`/arena/${activeSimSet.id}?mode=simulator&resume=1`)}
            >
              <span>Resume</span>
              <ArrowRight className="h-4 w-4" />
            </PressButton>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 columns: Selection Grid & Slide-to-Start */}
        <div className="space-y-6 lg:col-span-7">
          <section className="liquid-glass-panel rounded-[32px] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-medium text-white/80">01. Select Mock Set</h2>
              <span className="font-mono text-xs text-white/50">80 questions each</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {MOCK_SETS.map((setObj, idx) => {
                const stats = bestBySet.get(setObj.id);
                const isSelected = selectedSet?.id === setObj.id;
                const delay = 0.4 + idx * 0.08;
                return (
                  <button
                    key={setObj.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedSetId(setObj.id);
                    }}
                    style={{ animationDelay: `${delay}s` }}
                    className={`animate-fade-up flex min-h-[116px] flex-col justify-between rounded-[32px] p-5 text-left transition-transform active:scale-[0.98] ${
                      isSelected ? 'liquid-glass-selected' : 'liquid-glass hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-[11px] font-medium text-white/50">
                        0{idx + 1}
                      </span>
                      {setObj.subtitle && (
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-white/80">
                          {setObj.subtitle}
                        </span>
                      )}
                    </div>
                    <div className="mt-3">
                      <div className="text-base font-medium text-white">{setObj.title}</div>
                      <div className="mt-1 text-xs text-white/60">
                        {stats
                          ? `${stats.count} ${stats.count === 1 ? 'attempt' : 'attempts'} | Best ${stats.score}/80`
                          : 'Not attempted yet'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {selectedSet && (
            <section
              className="animate-fade-up liquid-glass-panel rounded-[32px] p-6"
              style={{ animationDelay: '0.56s' }}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-medium text-white/80">02. Select Mode</h2>
                  <p className="mt-0.5 text-xs text-white/55">
                    {selectedSet.title}: {selectedSet.totalQuestions} questions,{' '}
                    {selectedSet.durationMinutes} minutes, no negative marking.
                  </p>
                </div>
                <span className="liquid-glass rounded-full px-3 py-1 font-mono text-xs text-white/80">
                  Sec A: 40 | Sec B: 40
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSelectedMode('overdrive')}
                  className={`flex min-h-[124px] flex-col justify-between rounded-[32px] p-5 text-left transition-transform active:scale-[0.98] ${
                    selectedMode === 'overdrive'
                      ? 'liquid-glass-selected'
                      : 'liquid-glass hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-[11px] font-medium text-white/50">01</span>
                    <Swords className="h-4 w-4 text-white/80" />
                  </div>
                  <div className="mt-2">
                    <div className="text-base font-medium text-white">Neural Overdrive</div>
                    <p className="mt-1 text-xs leading-relaxed text-white/65">
                      Instant shortcut feedback, speed streaks, 3 lifelines, and Section B bosses.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMode('simulator')}
                  className={`flex min-h-[124px] flex-col justify-between rounded-[32px] p-5 text-left transition-transform active:scale-[0.98] ${
                    selectedMode === 'simulator'
                      ? 'liquid-glass-selected'
                      : 'liquid-glass hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-[11px] font-medium text-white/50">02</span>
                    <ShieldCheck className="h-4 w-4 text-[#86EFAC]" />
                  </div>
                  <div className="mt-2">
                    <div className="text-base font-medium text-white">120-Minute Simulator</div>
                    <p className="mt-1 text-xs leading-relaxed text-white/65">
                      Strict 120:00 countdown, Q1-Q80 palette, no feedback until submission.
                    </p>
                  </div>
                </button>
              </div>

              <div
                className="animate-fade-up mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
                style={{ animationDelay: '0.7s' }}
              >
                <div className="flex-1">
                  <SlideToConfirm label="Slide to Start" onConfirm={handleStart} />
                </div>
                <PressButton
                  type="button"
                  variant="primary"
                  onClick={handleStart}
                  className="h-14 shrink-0 px-6"
                >
                  <span>Start</span>
                  <ArrowRight className="h-4 w-4" />
                </PressButton>
              </div>
            </section>
          )}
        </div>

        {/* Right 5 columns: Recent Attempts & Friend Challenge */}
        <div className="space-y-6 lg:col-span-5">
          <section
            className="animate-fade-up liquid-glass-panel rounded-[32px] p-6"
            style={{ animationDelay: '0.64s' }}
          >
            <h2 className="text-sm font-medium text-white/80">Recent Attempts</h2>
            {attempts.length === 0 ? (
              <div className="liquid-glass mt-4 rounded-[24px] p-5 text-sm text-white/60">
                No attempts yet. Complete a set to see your score history and question autopsy here.
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {attempts.slice(0, 5).map((attempt) => (
                  <button
                    key={attempt.id}
                    type="button"
                    onClick={() => navigate(`/results/${attempt.id}`)}
                    className="liquid-glass flex w-full items-center justify-between gap-3 rounded-[22px] px-4 py-3.5 text-left transition-colors hover:bg-white/[0.08]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-white">
                          {attempt.setTitle}
                        </span>
                        {attempt.isPersonalBest && (
                          <Trophy className="h-3.5 w-3.5 shrink-0 text-[#FCD34D]" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-white/55">
                        {attempt.mode === 'overdrive' ? 'Neural Overdrive' : 'Simulator'} |{' '}
                        {formatDateShort(attempt.completedAt)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="font-mono text-sm font-medium text-white">
                        {attempt.score}/80
                      </div>
                      <div className="font-mono text-xs text-white/60">
                        {formatDurationVerbose(attempt.totalSeconds)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section
            className="animate-fade-up liquid-glass-panel rounded-[32px] p-6"
            style={{ animationDelay: '0.78s' }}
          >
            <h2 className="text-sm font-medium text-white/80">Friend Challenge</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-white/65">
              Paste a challenge code from a friend to compare your best score on that set side by side. Codes are for friendly comparison and are not tamper-proof.
            </p>
            <form onSubmit={handleCompareCode} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Paste APEX1... challenge code"
                aria-label="Challenge code"
                className="liquid-glass min-w-0 flex-1 rounded-full px-4 py-2.5 font-mono text-xs text-white placeholder:text-white/40"
              />
              <PressButton type="submit" variant="primary" className="shrink-0">
                <span>Compare</span>
                <ArrowRight className="h-4 w-4" />
              </PressButton>
            </form>

            {codeError && (
              <p className="mt-2.5 text-xs text-[#FDA4AF]" role="alert">
                {codeError}
              </p>
            )}

            {comparedResult && (
              <div className="liquid-glass mt-4 rounded-[22px] p-4 text-xs">
                <div className="mb-2 font-medium text-white">{comparedResult.setTitle}</div>
                <div className="grid grid-cols-3 gap-2 border-b border-white/15 pb-2 text-white/55">
                  <span>Metric</span>
                  <span className="text-right">{comparedResult.friendName}</span>
                  <span className="text-right">Your Best</span>
                </div>
                <div className="mt-2 space-y-1.5 font-mono">
                  <div className="grid grid-cols-3 gap-2">
                    <span className="font-sans text-white/75">Score</span>
                    <span className="text-right text-white">{comparedResult.friendScore}/80</span>
                    <span className="text-right text-white">
                      {comparedResult.myBestScore !== null
                        ? `${comparedResult.myBestScore}/80`
                        : 'None'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="font-sans text-white/75">Time</span>
                    <span className="text-right text-white/90">
                      {formatDurationVerbose(comparedResult.friendSeconds)}
                    </span>
                    <span className="text-right text-white/90">
                      {comparedResult.myBestSeconds !== null
                        ? formatDurationVerbose(comparedResult.myBestSeconds)
                        : 'None'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="font-sans text-white/75">Bosses</span>
                    <span className="text-right text-white/90">
                      {comparedResult.friendBosses}/8
                    </span>
                    <span className="text-right text-white/90">
                      {comparedResult.myBestBosses !== null
                        ? `${comparedResult.myBestBosses}/8`
                        : 'None'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="font-sans text-white/75">Max Streak</span>
                    <span className="text-right text-white/90">{comparedResult.friendStreak}</span>
                    <span className="text-right text-white/90">
                      {comparedResult.myBestStreak !== null ? comparedResult.myBestStreak : 'None'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
