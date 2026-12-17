import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  FileEdit,
  Grid,
  Lightbulb,
  Snowflake,
  SplitSquareHorizontal,
  Timer,
  X,
  XCircle,
} from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ConfirmModal } from '../components/ConfirmModal';
import { Footer } from '../components/Footer';
import { LiquidBackdrop } from '../components/LiquidBackdrop';
import { PressButton } from '../components/PressButton';
import { QuestionPalette } from '../components/QuestionPalette';
import { RoughSheetDrawer } from '../components/RoughSheetDrawer';
import { StructuredTable } from '../components/StructuredTable';
import { useAppState } from '../context/AppStateContext';
import { flattenMockSet, getMockSetById } from '../data/sets';
import { soundEngine } from '../lib/audio';
import { formatSecondsMMSS } from '../lib/format';
import { pickFiftyFiftyEliminations } from '../lib/lifelines';
import { getLogicSparkHint } from '../lib/logicSpark';
import {
  applyOverdriveAnswer,
  computeAttemptSummary,
  getLevelFromTotalXp,
  getMultiplierForStreak,
} from '../lib/scoring';
import { loadActiveSimulatorSession } from '../lib/storage';
import type { AttemptRecord, ExamMode } from '../types/exam';

const SIMULATOR_DURATION_MS = 120 * 60 * 1000;
const OPTION_LABELS = ['01', '02', '03', '04'] as const;
const OPTION_KEYS = ['A', 'B', 'C', 'D'] as const;

export function ArenaPage() {
  const { setId } = useParams<{ setId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { profile, attempts, setActiveSimulator, recordAttempt } = useAppState();

  const modeParam: ExamMode = searchParams.get('mode') === 'simulator' ? 'simulator' : 'overdrive';

  const mockSet = getMockSetById(setId ?? '');
  const items = useMemo(() => (mockSet ? flattenMockSet(mockSet) : []), [mockSet]);

  const initialSimRef = useRef<{
    setId: string;
    startedAt: string;
    endTimestamp: number;
    currentIndex: number;
    answers: Record<number, number>;
    markedIds: number[];
    visitedIds: number[];
    timeSpent: Record<number, number>;
  } | null | undefined>(undefined);

  if (initialSimRef.current === undefined) {
    if (modeParam === 'simulator' && mockSet) {
      const savedSim = loadActiveSimulatorSession();
      if (savedSim && savedSim.setId === mockSet.id) {
        initialSimRef.current = savedSim;
      } else {
        initialSimRef.current = {
          setId: mockSet.id,
          startedAt: new Date().toISOString(),
          endTimestamp: Date.now() + SIMULATOR_DURATION_MS,
          currentIndex: 0,
          answers: {},
          markedIds: [],
          visitedIds: [items[0]?.question.id ?? 1],
          timeSpent: {},
        };
      }
    } else {
      initialSimRef.current = null;
    }
  }
  const initialSim = initialSimRef.current;

  const [currentIndex, setCurrentIndex] = useState<number>(() => initialSim?.currentIndex ?? 0);
  const [answers, setAnswers] = useState<Record<number, number>>(() => initialSim?.answers ?? {});
  const [answerOrder, setAnswerOrder] = useState<number[]>([]);
  const [markedIds, setMarkedIds] = useState<Set<number>>(
    () => new Set(initialSim?.markedIds ?? [])
  );
  const [visitedIds, setVisitedIds] = useState<Set<number>>(
    () => new Set(initialSim?.visitedIds ?? (items[0] ? [items[0].question.id] : []))
  );
  const [timeSpent, setTimeSpent] = useState<Record<number, number>>(
    () => initialSim?.timeSpent ?? {}
  );

  const [simStartedAt] = useState<string>(
    () => initialSim?.startedAt ?? new Date().toISOString()
  );
  const [simEndTimestamp] = useState<number>(
    () => initialSim?.endTimestamp ?? Date.now() + SIMULATOR_DURATION_MS
  );
  const [simRemainingSec, setSimRemainingSec] = useState<number>(() =>
    Math.max(0, Math.floor((simEndTimestamp - Date.now()) / 1000))
  );

  const [overdriveElapsedSec, setOverdriveElapsedSec] = useState(0);
  const [streakState, setStreakState] = useState({
    currentStreak: 0,
    maxStreak: 0,
    speedBonus: 0,
  });

  const [usedFiftyFifty, setUsedFiftyFifty] = useState(false);
  const [eliminatedByQuestion, setEliminatedByQuestion] = useState<Record<number, number[]>>({});
  const [usedFreeze, setUsedFreeze] = useState(false);
  const [freezeSecondsLeft, setFreezeSecondsLeft] = useState(0);
  const [usedSpark, setUsedSpark] = useState(false);
  const [sparkByQuestion, setSparkByQuestion] = useState<Record<number, string>>({});

  const [roughOpen, setRoughOpen] = useState(false);
  const [scratchText, setScratchText] = useState('');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);

  const submittedRef = useRef(false);
  const currentItem = items[currentIndex];
  const currentQ = currentItem?.question;

  const answersRef = useRef(answers);
  const timeSpentRef = useRef(timeSpent);
  const freezeRef = useRef(freezeSecondsLeft);
  const currentQRef = useRef(currentQ);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    timeSpentRef.current = timeSpent;
  }, [timeSpent]);

  useEffect(() => {
    freezeRef.current = freezeSecondsLeft;
  }, [freezeSecondsLeft]);

  useEffect(() => {
    currentQRef.current = currentQ;
  }, [currentQ]);

  useEffect(() => {
    if (modeParam !== 'simulator' || !mockSet || submittedRef.current) return;
    setActiveSimulator({
      setId: mockSet.id,
      startedAt: simStartedAt,
      endTimestamp: simEndTimestamp,
      currentIndex,
      answers,
      markedIds: Array.from(markedIds),
      visitedIds: Array.from(visitedIds),
      timeSpent,
    });
  }, [
    answers,
    currentIndex,
    markedIds,
    mockSet,
    modeParam,
    setActiveSimulator,
    simEndTimestamp,
    simStartedAt,
    timeSpent,
    visitedIds,
  ]);

  useEffect(() => {
    if (modeParam !== 'simulator') return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (submittedRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [modeParam]);

  const finishAttempt = useCallback(
    (finalAnswers: Record<number, number>, finalTimeSpent: Record<number, number>) => {
      if (!mockSet || submittedRef.current) return;
      submittedRef.current = true;

      if (modeParam === 'simulator') {
        setActiveSimulator(null);
      }

      const summary = computeAttemptSummary({
        mockSet,
        mode: modeParam,
        answers: finalAnswers,
        timeSpent: finalTimeSpent,
        answerOrder,
      });

      const previousBestOnSet = attempts
        .filter((a) => a.setId === mockSet.id)
        .reduce((max, a) => Math.max(max, a.score), -1);

      const isPersonalBest = summary.score > previousBestOnSet;
      const levelBefore = getLevelFromTotalXp(profile.totalXp).level;
      const levelAfter = getLevelFromTotalXp(profile.totalXp + summary.xpEarned).level;

      const totalSeconds =
        modeParam === 'simulator'
          ? Math.max(
              1,
              Math.round((SIMULATOR_DURATION_MS - Math.max(0, simEndTimestamp - Date.now())) / 1000)
            )
          : Math.max(1, overdriveElapsedSec);

      const record: AttemptRecord = {
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        setId: mockSet.id,
        setTitle: mockSet.title,
        mode: modeParam,
        completedAt: new Date().toISOString(),
        score: summary.score,
        totalQuestions: mockSet.totalQuestions,
        accuracy: summary.accuracy,
        totalSeconds,
        matchPoints: summary.matchPoints,
        speedBonus: summary.speedBonus,
        bossBonus: summary.bossBonus,
        bossesCleared: summary.bossesCleared,
        maxStreak: summary.maxStreak,
        sectionAScore: summary.sectionAScore,
        sectionBScore: summary.sectionBScore,
        xpEarned: summary.xpEarned,
        levelBefore,
        levelAfter,
        isPersonalBest,
        answers: finalAnswers,
        markedIds: Array.from(markedIds),
        timeSpent: finalTimeSpent,
        topTimeSinks: summary.topTimeSinks,
        bossResults: summary.bossResults,
      };

      recordAttempt(record);
      soundEngine.playComplete();
      navigate(`/results/${record.id}`, { replace: true });
    },
    [
      answerOrder,
      attempts,
      markedIds,
      mockSet,
      modeParam,
      navigate,
      overdriveElapsedSec,
      profile.totalXp,
      recordAttempt,
      setActiveSimulator,
      simEndTimestamp,
    ]
  );

  useEffect(() => {
    if (!mockSet) return;
    const interval = window.setInterval(() => {
      if (submittedRef.current) return;

      if (modeParam === 'simulator') {
        const remaining = Math.max(0, Math.floor((simEndTimestamp - Date.now()) / 1000));
        setSimRemainingSec(remaining);
        if (remaining <= 0) {
          finishAttempt(answersRef.current, timeSpentRef.current);
          return;
        }
      } else {
        setOverdriveElapsedSec((s) => s + 1);
      }

      const activeQ = currentQRef.current;
      if (!activeQ) return;

      if (modeParam === 'overdrive' && freezeRef.current > 0) {
        setFreezeSecondsLeft((f) => Math.max(0, f - 1));
      } else if (!(modeParam === 'overdrive' && answersRef.current[activeQ.id] !== undefined)) {
        setTimeSpent((prev) => ({
          ...prev,
          [activeQ.id]: (prev[activeQ.id] ?? 0) + 1,
        }));
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [finishAttempt, mockSet, modeParam, simEndTimestamp]);

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= items.length) return;
      const targetQId = items[nextIndex].question.id;
      setCurrentIndex(nextIndex);
      setVisitedIds((prev) => {
        if (prev.has(targetQId)) return prev;
        const next = new Set(prev);
        next.add(targetQId);
        return next;
      });
    },
    [items]
  );

  const handleSelectOption = useCallback(
    (optIndex: number) => {
      if (!currentQ) return;
      if (modeParam === 'overdrive') {
        if (answers[currentQ.id] !== undefined) return;
        const eliminated = eliminatedByQuestion[currentQ.id];
        if (eliminated && eliminated.includes(optIndex)) return;

        const isCorrect = optIndex === currentQ.correctIndex;
        const secs = timeSpent[currentQ.id] ?? 0;

        if (isCorrect) {
          soundEngine.playCorrect();
        } else {
          soundEngine.playWrong();
        }

        setAnswers((prev) => ({ ...prev, [currentQ.id]: optIndex }));
        setAnswerOrder((prev) => [...prev, currentQ.id]);
        setStreakState((prev) => applyOverdriveAnswer(prev, isCorrect, secs).nextState);
      } else {
        soundEngine.playClick();
        setAnswers((prev) => ({ ...prev, [currentQ.id]: optIndex }));
      }
    },
    [answers, currentQ, eliminatedByQuestion, modeParam, timeSpent]
  );

  const toggleMark = useCallback(() => {
    if (!currentQ) return;
    soundEngine.playClick();
    setMarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(currentQ.id)) {
        next.delete(currentQ.id);
      } else {
        next.add(currentQ.id);
      }
      return next;
    });
  }, [currentQ]);

  const handleNext = useCallback(() => {
    soundEngine.playClick();
    if (currentIndex < items.length - 1) {
      goToIndex(currentIndex + 1);
    } else if (modeParam === 'overdrive') {
      finishAttempt(answers, timeSpent);
    } else {
      setSubmitModalOpen(true);
    }
  }, [answers, currentIndex, finishAttempt, goToIndex, items.length, modeParam, timeSpent]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (exitModalOpen || submitModalOpen) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === 'r') {
        e.preventDefault();
        setRoughOpen((v) => !v);
        return;
      }
      if (roughOpen) return;

      if (key === 'm') {
        e.preventDefault();
        toggleMark();
        return;
      }
      if (key === 'enter') {
        e.preventDefault();
        handleNext();
        return;
      }

      const keyMap: Record<string, number> = {
        '1': 0,
        '2': 1,
        '3': 2,
        '4': 3,
        a: 0,
        b: 1,
        c: 2,
        d: 3,
      };
      if (key in keyMap) {
        e.preventDefault();
        handleSelectOption(keyMap[key]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [exitModalOpen, handleNext, handleSelectOption, roughOpen, submitModalOpen, toggleMark]);

  if (!mockSet || !currentItem || !currentQ) {
    return (
      <div className="relative flex min-h-screen flex-col text-white">
        <LiquidBackdrop />
        <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center p-6 text-center">
          <div className="liquid-glass-panel rounded-[32px] p-8">
            <h1 className="text-xl font-medium text-white">Mock set not found</h1>
            <p className="mt-2 text-sm text-white/70">
              The requested mock set could not be loaded.
            </p>
            <PressButton type="button" className="mt-5" onClick={() => navigate('/')}>
              Return to Lobby
            </PressButton>
          </div>
        </main>
        <Footer compact />
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const markedCount = markedIds.size;
  const unansweredCount = items.length - answeredCount;
  const progressPct = Math.round((answeredCount / items.length) * 100);

  const currentQuestionSeconds = timeSpent[currentQ.id] ?? 0;
  const isOver90 = modeParam === 'overdrive' && currentQuestionSeconds >= 90;
  const isOver120 = modeParam === 'overdrive' && currentQuestionSeconds >= 120;
  const isFrozen = modeParam === 'overdrive' && freezeSecondsLeft > 0;

  let stopwatchCls = 'liquid-glass text-white';
  if (isFrozen) {
    stopwatchCls = 'liquid-glass-selected text-[#67E8F9] ring-2 ring-[#22D3EE]';
  } else if (isOver120) {
    stopwatchCls = 'liquid-glass text-[#FDA4AF] ring-1 ring-[#F43F5E] timer-pulse-rose';
  } else if (isOver90) {
    stopwatchCls = 'liquid-glass text-[#FCD34D] ring-1 ring-[#F59E0B]';
  }

  const chosenOption = answers[currentQ.id];
  const isAnswered = chosenOption !== undefined;
  const isMarked = markedIds.has(currentQ.id);
  const eliminated = eliminatedByQuestion[currentQ.id] ?? [];
  const sparkText = sparkByQuestion[currentQ.id];

  const handleUseFiftyFifty = () => {
    if (usedFiftyFifty || isAnswered) return;
    soundEngine.playClick();
    const pair = pickFiftyFiftyEliminations(currentQ.correctIndex, currentQ.id);
    setUsedFiftyFifty(true);
    setEliminatedByQuestion((prev) => ({ ...prev, [currentQ.id]: pair }));
  };

  const handleUseFreeze = () => {
    if (usedFreeze || isAnswered) return;
    soundEngine.playClick();
    setUsedFreeze(true);
    setFreezeSecondsLeft(30);
  };

  const handleUseSpark = () => {
    if (usedSpark || isAnswered) return;
    soundEngine.playClick();
    const hint = getLogicSparkHint(currentQ.shortcut, currentQ);
    setUsedSpark(true);
    setSparkByQuestion((prev) => ({ ...prev, [currentQ.id]: hint }));
  };

  const renderOptionsAndControls = () => (
    <div className="space-y-4">
      {modeParam === 'overdrive' && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={usedFiftyFifty || isAnswered}
            onClick={handleUseFiftyFifty}
            className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-white/90 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <SplitSquareHorizontal className="h-3.5 w-3.5 text-white/80" />
            <span>50:50 {usedFiftyFifty ? '(Used)' : ''}</span>
          </button>

          <button
            type="button"
            disabled={usedFreeze || isAnswered}
            onClick={handleUseFreeze}
            className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-white/90 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Snowflake className="h-3.5 w-3.5 text-[#67E8F9]" />
            <span>
              Chrono Freeze {isFrozen ? `(${freezeSecondsLeft}s)` : usedFreeze ? '(Used)' : ''}
            </span>
          </button>

          <button
            type="button"
            disabled={usedSpark || isAnswered}
            onClick={handleUseSpark}
            className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-white/90 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Lightbulb className="h-3.5 w-3.5 text-[#FCD34D]" />
            <span>Logic Spark {usedSpark ? '(Used)' : ''}</span>
          </button>
        </div>
      )}

      {modeParam === 'overdrive' && sparkText && !isAnswered && (
        <div className="liquid-glass-selected rounded-2xl px-4 py-3 text-sm text-white/90">
          <span className="font-medium text-[#FCD34D]">Logic Spark: </span>
          <span>{sparkText}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {currentQ.options.map((optText, optIdx) => {
          const isEliminated = modeParam === 'overdrive' && eliminated.includes(optIdx);
          const isSelected = chosenOption === optIdx;
          const isCorrectOpt = optIdx === currentQ.correctIndex;
          const displayLabel = optText.replace(/^[A-D]\)\s*/, '');

          let optionCls = 'liquid-glass text-white hover:bg-white/[0.08]';
          if (isEliminated) {
            optionCls = 'liquid-glass opacity-35 line-through';
          } else if (modeParam === 'overdrive' && isAnswered) {
            if (isCorrectOpt) {
              optionCls = 'liquid-glass-selected ring-2 ring-[#22C55E] text-white';
            } else if (isSelected && !isCorrectOpt) {
              optionCls = 'liquid-glass-selected ring-2 ring-[#F43F5E] text-white';
            } else {
              optionCls = 'liquid-glass opacity-55 text-white/75';
            }
          } else if (isSelected) {
            optionCls = 'liquid-glass-selected text-white';
          }

          return (
            <motion.button
              key={optIdx}
              type="button"
              disabled={isEliminated || (modeParam === 'overdrive' && isAnswered)}
              whileTap={
                isEliminated || (modeParam === 'overdrive' && isAnswered)
                  ? undefined
                  : { scale: 0.98 }
              }
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              onClick={() => handleSelectOption(optIdx)}
              aria-label={optText}
              className={`flex min-h-[84px] flex-col justify-between rounded-[28px] p-4 text-left transition-all ${optionCls}`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-[11px] font-medium text-white/50">
                  {OPTION_LABELS[optIdx]} ({OPTION_KEYS[optIdx]})
                </span>
                {modeParam === 'overdrive' && isAnswered && isCorrectOpt && (
                  <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                )}
                {modeParam === 'overdrive' && isAnswered && isSelected && !isCorrectOpt && (
                  <XCircle className="h-4 w-4 text-[#F43F5E]" />
                )}
              </div>
              <span className="mt-2 text-base font-medium leading-snug text-white">
                {displayLabel}
              </span>
            </motion.button>
          );
        })}
      </div>

      {modeParam === 'overdrive' && isAnswered && (
        <div
          className={`liquid-glass-selected rounded-[24px] p-4 text-sm ${
            chosenOption === currentQ.correctIndex
              ? 'ring-1 ring-[#22C55E]/70'
              : 'ring-1 ring-[#F43F5E]/70'
          }`}
        >
          <div className="font-medium text-white">
            {chosenOption === currentQ.correctIndex
              ? 'Correct'
              : `Incorrect. Correct answer: ${currentQ.options[currentQ.correctIndex]}`}
          </div>
          <p className="mt-1.5 leading-relaxed text-white/85">
            <strong className="font-medium text-white">Shortcut: </strong>
            {currentQ.shortcut}
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <PressButton
            type="button"
            variant="secondary"
            disabled={currentIndex === 0}
            onClick={() => goToIndex(currentIndex - 1)}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Prev</span>
          </PressButton>

          <PressButton
            type="button"
            variant={isMarked ? 'primary' : 'secondary'}
            onClick={toggleMark}
            className={isMarked ? 'ring-1 ring-[#F59E0B] text-[#FCD34D]' : ''}
          >
            <Bookmark className="h-4 w-4" />
            <span>{isMarked ? 'Marked' : 'Mark'}</span>
          </PressButton>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {modeParam === 'overdrive' && currentIndex < items.length - 1 && (
            <PressButton
              type="button"
              variant="secondary"
              onClick={() => finishAttempt(answers, timeSpent)}
            >
              Finish Set
            </PressButton>
          )}
          <PressButton type="button" variant="primary" onClick={handleNext} className="px-5">
            <span>{currentIndex === items.length - 1 ? 'Finish' : 'Next'}</span>
            <ArrowRight className="h-4 w-4" />
          </PressButton>
        </div>
      </div>

      <p className="text-xs text-white/55">
        Keys: 1-4 or A-D to select, Enter for next, M to mark, R for rough sheet.
      </p>
    </div>
  );

  const activeCaselet = currentItem.caselet;
  const caseletCorrectCount = activeCaselet
    ? activeCaselet.questions.filter((q) => answers[q.id] === q.correctIndex).length
    : 0;
  const bossRemainingHp = 5 - caseletCorrectCount;

  return (
    <div className="relative flex min-h-screen flex-col text-white lg:h-screen lg:overflow-hidden">
      <LiquidBackdrop />

      {/* Top Glass HUD */}
      <header className="shrink-0 border-b border-white/15 bg-slate-950/25 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 lg:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setExitModalOpen(true)}
              aria-label="Exit exam"
              className="liquid-glass rounded-full p-2 text-white/85 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="liquid-glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-white/90">
              <Timer className="h-3 w-3 text-white/80" />
              <span>
                {modeParam === 'overdrive' ? 'Neural Overdrive' : 'Simulator'} | {mockSet.title}
              </span>
            </span>

            <span className="liquid-glass-selected rounded-full px-3 py-1.5 font-mono text-xs font-medium text-white">
              Q{currentQ.id}/80 ({currentItem.section === 'A' ? 'Sec A' : 'Sec B'})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {modeParam === 'overdrive' && (
              <div className="liquid-glass flex items-center gap-3 rounded-full px-3.5 py-1.5 text-xs">
                <span className="text-white/75">
                  Streak:{' '}
                  <strong className="font-mono text-white">{streakState.currentStreak}</strong>
                </span>
                <span className="text-white/75">
                  Multiplier:{' '}
                  <strong className="font-mono text-[#86EFAC]">
                    x{getMultiplierForStreak(streakState.currentStreak)}
                  </strong>
                </span>
              </div>
            )}

            <div className="liquid-glass flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-sm font-medium text-white">
              <Clock className="h-3.5 w-3.5 text-white/80" />
              <span>
                {modeParam === 'simulator'
                  ? formatSecondsMMSS(simRemainingSec)
                  : formatSecondsMMSS(overdriveElapsedSec)}
              </span>
            </div>

            <div
              className={`rounded-full px-3.5 py-1.5 font-mono text-sm font-medium ${stopwatchCls}`}
              title="Time spent on current question"
            >
              {formatSecondsMMSS(currentQuestionSeconds)}
            </div>

            <PressButton
              type="button"
              variant={roughOpen ? 'primary' : 'secondary'}
              className="px-3.5 py-1.5 text-xs"
              onClick={() => setRoughOpen((v) => !v)}
            >
              <FileEdit className="h-3.5 w-3.5" />
              <span>Rough Sheet</span>
            </PressButton>

            {modeParam === 'simulator' && (
              <>
                <PressButton
                  type="button"
                  variant={paletteOpen ? 'primary' : 'secondary'}
                  className="px-3.5 py-1.5 text-xs"
                  onClick={() => setPaletteOpen((v) => !v)}
                >
                  <Grid className="h-3.5 w-3.5" />
                  <span>Palette</span>
                </PressButton>
                <PressButton
                  type="button"
                  variant="primary"
                  className="px-4 py-1.5 text-xs"
                  onClick={() => setSubmitModalOpen(true)}
                >
                  Submit
                </PressButton>
              </>
            )}
          </div>
        </div>

        {/* Segmented Progress Track */}
        <div className="mx-auto max-w-[1440px] px-4 pb-2.5 lg:px-6">
          <div className="flex items-center gap-2.5">
            <div className="grid flex-1 grid-cols-10 gap-1">
              <div
                className="col-span-2 h-1.5 overflow-hidden rounded-full bg-white/15"
                title="Section A (Q1-Q40)"
              >
                <div
                  className="h-full rounded-full bg-white transition-all duration-200"
                  style={{
                    width: `${Math.round(
                      (mockSet.sectionA.filter((q) => answers[q.id] !== undefined).length / 40) *
                        100
                    )}%`,
                  }}
                />
              </div>
              {mockSet.sectionB.map((caselet) => {
                const done = caselet.questions.filter((q) => answers[q.id] !== undefined).length;
                return (
                  <div
                    key={caselet.caseletId}
                    className="h-1.5 overflow-hidden rounded-full bg-white/15"
                    title={`${caselet.caseletId}: ${done}/5`}
                  >
                    <div
                      className="h-full rounded-full bg-[#22C55E] transition-all duration-200"
                      style={{ width: `${Math.round((done / 5) * 100)}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <span className="font-mono text-xs text-white/75 tabular-nums">
              {answeredCount}/80 ({progressPct}%)
            </span>
          </div>
        </div>
      </header>

      {/* Center Stage */}
      <main className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col px-4 py-4 lg:overflow-hidden lg:px-6">
        {modeParam === 'simulator' && (
          <div className="liquid-glass mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-full px-4 py-2 text-xs text-white/85">
            <span>Real Exam Simulator: No negative marking.</span>
            <span className="font-mono text-white/75">
              Answered: {answeredCount} | Marked: {markedCount} | Unanswered: {unansweredCount}
            </span>
          </div>
        )}

        {modeParam === 'simulator' && paletteOpen && (
          <div className="mb-4 shrink-0 overflow-y-auto lg:max-h-72">
            <QuestionPalette
              items={items}
              currentIndex={currentIndex}
              answers={answers}
              markedIds={markedIds}
              visitedIds={visitedIds}
              onSelectIndex={(idx) => {
                goToIndex(idx);
                setPaletteOpen(false);
              }}
            />
          </div>
        )}

        {currentItem.section === 'A' ? (
          <div className="flex min-h-0 flex-1 items-start justify-center overflow-y-auto py-2">
            <div className="liquid-glass-panel w-full max-w-[820px] rounded-[32px] p-6 sm:p-8">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/15 pb-3 text-xs text-white/60">
                <span>Section A: Standalone Question {currentQ.id}</span>
                <span className="font-mono">Q{currentQ.id} of 80</span>
              </div>
              <p className="mb-6 whitespace-pre-line text-lg font-normal leading-relaxed tracking-tight text-white sm:text-xl">
                {currentQ.question}
              </p>
              {renderOptionsAndControls()}
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-5 lg:flex-row">
            {/* Left Stimulus Plane (52%) */}
            <section className="liquid-glass-panel w-full space-y-4 rounded-[32px] p-6 lg:h-full lg:w-[52%] lg:overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3">
                <div>
                  <span className="text-xs font-medium text-white/55">
                    Caselet {activeCaselet?.caseletId} (Q{activeCaselet?.questions[0]?.id}-Q
                    {activeCaselet?.questions[4]?.id})
                  </span>
                  <h2 className="text-base font-medium text-white">{activeCaselet?.bossName}</h2>
                </div>
                {modeParam === 'overdrive' && (
                  <div className="flex flex-col items-end gap-1">
                    <span className="font-mono text-xs text-white/80">
                      Boss HP: {bossRemainingHp}/5
                    </span>
                    <div className="flex gap-1" aria-label={`Boss HP ${bossRemainingHp} of 5`}>
                      {[0, 1, 2, 3, 4].map((seg) => {
                        const alive = seg < bossRemainingHp;
                        return (
                          <motion.div
                            key={seg}
                            initial={false}
                            animate={{
                              opacity: alive ? 1 : 0.25,
                              scaleY: alive ? 1 : 0.7,
                            }}
                            transition={{ duration: 0.2 }}
                            className={`h-2 w-6 rounded-full ${
                              alive ? 'bg-[#F43F5E]' : 'bg-white/20'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="liquid-glass rounded-[24px] p-4">
                <p className="whitespace-pre-line text-base leading-relaxed text-white/90">
                  {activeCaselet?.directions}
                </p>
              </div>

              {activeCaselet?.tables.map((tbl, tIdx) => (
                <StructuredTable key={tIdx} table={tbl} />
              ))}
            </section>

            {/* Right Response Plane (48%) */}
            <section className="liquid-glass-panel w-full space-y-5 rounded-[32px] p-6 lg:h-full lg:w-[48%] lg:overflow-y-auto">
              <div
                className="flex flex-wrap gap-2 border-b border-white/15 pb-3"
                role="tablist"
                aria-label="Caselet questions"
              >
                {activeCaselet?.questions.map((subQ, subIdx) => {
                  const targetIdx = 40 + (currentItem.caseletIndex ?? 0) * 5 + subIdx;
                  const active = targetIdx === currentIndex;
                  const subAnswered = answers[subQ.id] !== undefined;
                  const subMarked = markedIds.has(subQ.id);

                  let tabCls = 'liquid-glass text-white/75 hover:text-white';
                  if (active) {
                    tabCls = 'liquid-glass-selected text-white';
                  } else if (subMarked) {
                    tabCls = 'liquid-glass ring-1 ring-[#F59E0B] text-[#FCD34D]';
                  } else if (subAnswered) {
                    tabCls = 'liquid-glass ring-1 ring-[#22C55E] text-[#86EFAC]';
                  }

                  return (
                    <button
                      key={subQ.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => goToIndex(targetIdx)}
                      className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition-colors ${tabCls}`}
                    >
                      Q{subIdx + 1} ({subQ.id})
                    </button>
                  );
                })}
              </div>

              <p className="whitespace-pre-line text-lg font-normal leading-relaxed tracking-tight text-white">
                {currentQ.question}
              </p>

              {renderOptionsAndControls()}
            </section>
          </div>
        )}
      </main>

      <Footer compact />

      <RoughSheetDrawer
        open={roughOpen}
        onClose={() => setRoughOpen(false)}
        scratchText={scratchText}
        onScratchTextChange={setScratchText}
      />

      <ConfirmModal
        open={exitModalOpen}
        title="Exit current session?"
        description={
          modeParam === 'simulator'
            ? 'Your simulator timer continues running in the background and your progress stays saved so you can resume from the lobby.'
            : 'Exiting now will discard your current Neural Overdrive session.'
        }
        confirmLabel="Exit to Lobby"
        confirmVariant="danger"
        onConfirm={() => {
          setExitModalOpen(false);
          navigate('/');
        }}
        onCancel={() => setExitModalOpen(false)}
      />

      <ConfirmModal
        open={submitModalOpen}
        title="Submit exam?"
        description="Once submitted, your answers will be scored and you can review every shortcut in the autopsy."
        details={
          <div className="liquid-glass grid grid-cols-3 gap-2 rounded-2xl p-3.5 text-center font-mono text-xs">
            <div>
              <div className="text-lg font-bold text-[#86EFAC]">{answeredCount}</div>
              <div className="font-sans text-white/60">Answered</div>
            </div>
            <div>
              <div className="text-lg font-bold text-[#FCD34D]">{markedCount}</div>
              <div className="font-sans text-white/60">Marked</div>
            </div>
            <div>
              <div className="text-lg font-bold text-[#FDA4AF]">{unansweredCount}</div>
              <div className="font-sans text-white/60">Unanswered</div>
            </div>
          </div>
        }
        confirmLabel="Submit Exam"
        confirmVariant="primary"
        onConfirm={() => {
          setSubmitModalOpen(false);
          finishAttempt(answers, timeSpent);
        }}
        onCancel={() => setSubmitModalOpen(false)}
      />
    </div>
  );
}
