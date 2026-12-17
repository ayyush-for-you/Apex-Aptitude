import { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, RotateCcw, Search, Trophy } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { PressButton } from '../components/PressButton';
import { StructuredTable } from '../components/StructuredTable';
import { useAppState } from '../context/AppStateContext';
import { flattenMockSet, getMockSetById } from '../data/sets';
import { encodeChallengeCode } from '../lib/challengeCode';
import { formatDurationVerbose, formatSecondsMMSS } from '../lib/format';
import { formatXpValue, getLevelFromTotalXp, getRankForLevel } from '../lib/scoring';

type AutopsyFilter = 'all' | 'wrong' | 'slow' | 'marked';

export function ResultsPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();
  const { attempts, profile } = useAppState();

  const attempt = attempts.find((a) => a.id === attemptId);
  const mockSet = attempt ? getMockSetById(attempt.setId) : undefined;
  const items = useMemo(() => (mockSet ? flattenMockSet(mockSet) : []), [mockSet]);

  const [autopsyOpen, setAutopsyOpen] = useState(false);
  const [filter, setFilter] = useState<AutopsyFilter>('all');
  const [copied, setCopied] = useState(false);

  if (!attempt || !mockSet) {
    return (
      <div className="liquid-glass-panel rounded-[32px] p-8 text-center">
        <h1 className="text-xl font-medium text-white">Attempt not found</h1>
        <p className="mt-2 text-sm text-white/70">
          This result record is not present in local storage.
        </p>
        <PressButton type="button" className="mt-5" onClick={() => navigate('/')}>
          Return to Sets
        </PressButton>
      </div>
    );
  }

  const rank = getRankForLevel(attempt.levelAfter);
  const { level, xpIntoLevel, xpForNextLevel } = getLevelFromTotalXp(profile.totalXp);
  const xpPct = Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100));
  const leveledUp = attempt.levelAfter > attempt.levelBefore;

  const markedSet = new Set(attempt.markedIds);

  const filteredItems = items.filter((item) => {
    const qId = item.question.id;
    const userAns = attempt.answers[qId];
    const isWrongOrSkipped = userAns !== item.question.correctIndex;
    const secs = attempt.timeSpent[qId] ?? 0;

    if (filter === 'wrong') return isWrongOrSkipped;
    if (filter === 'slow') return secs > 90;
    if (filter === 'marked') return markedSet.has(qId);
    return true;
  });

  const maxTimeSinkSec = Math.max(1, ...attempt.topTimeSinks.map((t) => t.seconds));

  const handleCopyChallengeCard = async () => {
    const code = encodeChallengeCode({
      setId: attempt.setId,
      score: attempt.score,
      seconds: attempt.totalSeconds,
      bosses: attempt.bossesCleared,
      maxStreak: attempt.maxStreak,
      name: profile.nickname,
      version: 1,
    });

    const cardText = [
      `APEX APTITUDE - ${attempt.setTitle}`,
      `Player: ${profile.nickname}`,
      `Score: ${attempt.score}/80 (${attempt.accuracy}%)`,
      `Time Taken: ${formatDurationVerbose(attempt.totalSeconds)}`,
      `Bosses Cleared: ${attempt.bossesCleared}/8`,
      `Max Streak: ${attempt.maxStreak}`,
      `Challenge Code: ${code}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(cardText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      const area = document.createElement('textarea');
      area.value = cardText;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <section className="liquid-glass-panel rounded-[32px] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex h-11 w-11 items-center justify-center">
                <div className="voice-gold-glow pointer-events-none absolute -inset-3 rounded-full" />
                <span className="liquid-glass relative flex h-11 w-11 items-center justify-center rounded-full">
                  <Trophy className="h-5 w-5 text-[#FCD34D]" />
                </span>
              </div>
              <span className="liquid-glass rounded-full px-3 py-1 text-xs font-medium text-white/90">
                {rank}
              </span>
              {attempt.isPersonalBest ? (
                <span className="liquid-glass-selected rounded-full px-3 py-1 text-xs font-medium text-[#FCD34D]">
                  New Personal Best
                </span>
              ) : (
                <span className="liquid-glass rounded-full px-3 py-1 text-xs font-medium text-white/75">
                  Set Complete
                </span>
              )}
            </div>
            <h1 className="text-[28px] font-normal tracking-tight text-white">
              {attempt.setTitle}
            </h1>
            <p className="text-sm text-white/70">
              {attempt.mode === 'overdrive' ? 'Neural Overdrive' : '120-Minute Simulator'} | Time
              taken: <span className="font-mono">{formatDurationVerbose(attempt.totalSeconds)}</span>
            </p>
          </div>

          <div className="liquid-glass-selected rounded-[28px] px-7 py-4 text-right">
            <div className="font-mono text-3xl font-medium text-white">
              {attempt.score}
              <span className="text-lg text-white/55">/80</span>
            </div>
            <div className="mt-1 font-mono text-sm text-[#86EFAC]">
              {attempt.accuracy}% accuracy
            </div>
          </div>
        </div>

        {/* Three Stat Blocks */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {attempt.mode === 'overdrive' ? (
            <>
              <div className="liquid-glass rounded-[24px] p-5">
                <div className="text-xs text-white/55">Match Points</div>
                <div className="mt-1 font-mono text-2xl font-medium text-white">
                  {attempt.matchPoints}
                </div>
              </div>
              <div className="liquid-glass rounded-[24px] p-5">
                <div className="text-xs text-white/55">Speed Bonus</div>
                <div className="mt-1 font-mono text-2xl font-medium text-[#86EFAC]">
                  +{formatXpValue(attempt.speedBonus)}
                </div>
              </div>
              <div className="liquid-glass rounded-[24px] p-5">
                <div className="text-xs text-white/55">Bosses Cleared</div>
                <div className="mt-1 font-mono text-2xl font-medium text-white">
                  {attempt.bossesCleared}/8
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="liquid-glass rounded-[24px] p-5">
                <div className="text-xs text-white/55">Section A Score</div>
                <div className="mt-1 font-mono text-2xl font-medium text-white">
                  {attempt.sectionAScore}/40
                </div>
              </div>
              <div className="liquid-glass rounded-[24px] p-5">
                <div className="text-xs text-white/55">Section B Score</div>
                <div className="mt-1 font-mono text-2xl font-medium text-white">
                  {attempt.sectionBScore}/40
                </div>
              </div>
              <div className="liquid-glass rounded-[24px] p-5">
                <div className="text-xs text-white/55">Total Time</div>
                <div className="mt-1 font-mono text-2xl font-medium text-white">
                  {formatDurationVerbose(attempt.totalSeconds)}
                </div>
              </div>
            </>
          )}
        </div>

        {/* XP Gained */}
        <div className="liquid-glass mt-6 rounded-[24px] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-medium text-white">
              XP Gained:{' '}
              <span className="font-mono text-[#86EFAC]">
                +{formatXpValue(attempt.xpEarned)} XP
              </span>
            </div>
            <div className="font-mono text-xs text-white/75">
              Lv {level} ({formatXpValue(xpIntoLevel)}/{xpForNextLevel} XP)
            </div>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/15">
            <div className="h-full rounded-full bg-[#22C55E]" style={{ width: `${xpPct}%` }} />
          </div>
          {leveledUp && (
            <p className="mt-2 text-xs font-medium text-[#86EFAC]">
              Level up: advanced from Level {attempt.levelBefore} to Level {attempt.levelAfter} ({rank}).
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap gap-3">
          <PressButton
            type="button"
            variant="primary"
            onClick={() => navigate(`/arena/${attempt.setId}?mode=${attempt.mode}`)}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retry Set</span>
          </PressButton>

          <PressButton
            type="button"
            variant="secondary"
            onClick={() => setAutopsyOpen((v) => !v)}
          >
            <Search className="h-4 w-4" />
            <span>{autopsyOpen ? 'Hide Autopsy' : 'Open Autopsy'}</span>
            <ArrowRight className="h-4 w-4" />
          </PressButton>

          <PressButton type="button" variant="secondary" onClick={handleCopyChallengeCard}>
            {copied ? <Check className="h-4 w-4 text-[#86EFAC]" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Challenge Card Copied' : 'Copy Challenge Card'}</span>
          </PressButton>
        </div>
      </section>

      {/* Boss Matrix + Top 5 Time-Sinks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {attempt.mode === 'overdrive' && (
          <section className="liquid-glass-panel rounded-[32px] p-6 lg:col-span-6">
            <h2 className="text-sm font-medium text-white/80">Section B Boss Matrix</h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {attempt.bossResults.map((b) => (
                <div
                  key={b.caseletId}
                  className={`rounded-2xl p-3.5 ${
                    b.defeated
                      ? 'liquid-glass-selected ring-1 ring-[#22C55E]/70'
                      : 'liquid-glass'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="font-medium text-white">{b.caseletId}</span>
                    <span className={b.defeated ? 'text-[#86EFAC]' : 'text-white/60'}>
                      {b.correctCount}/5
                    </span>
                  </div>
                  <div className="mt-1 truncate text-[11px] text-white/55" title={b.bossName}>
                    {b.bossName}
                  </div>
                  <div className="mt-1.5 font-mono text-[11px] text-white/80">
                    {b.defeated ? `+${b.bonusPoints} pts` : '0 pts'}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section
          className={`liquid-glass-panel rounded-[32px] p-6 ${
            attempt.mode === 'overdrive' ? 'lg:col-span-6' : 'lg:col-span-12'
          }`}
        >
          <h2 className="text-sm font-medium text-white/80">Top 5 Time-Sinks</h2>
          {attempt.topTimeSinks.length === 0 ? (
            <p className="mt-3 text-sm text-white/60">
              No per-question timing recorded for this attempt.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {attempt.topTimeSinks.map((entry) => {
                const barPct = Math.max(8, Math.round((entry.seconds / maxTimeSinkSec) * 100));
                const slow = entry.seconds > 90;
                return (
                  <div key={entry.questionId} className="liquid-glass rounded-2xl p-3.5">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="font-medium text-white/90">
                        Question {entry.questionId}
                      </span>
                      <span className={slow ? 'font-medium text-[#FDA4AF]' : 'text-white'}>
                        {formatSecondsMMSS(entry.seconds)}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                      <div
                        className={`h-full rounded-full ${slow ? 'bg-[#F43F5E]' : 'bg-white'}`}
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Autopsy */}
      {autopsyOpen && (
        <section className="liquid-glass-panel space-y-4 rounded-[32px] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
            <div>
              <h2 className="text-lg font-medium text-white">Question Autopsy</h2>
              <p className="text-xs text-white/60">
                Showing {filteredItems.length} of {items.length} questions
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'wrong', label: 'Wrong' },
                  { id: 'slow', label: 'Slow (>90s)' },
                  { id: 'marked', label: 'Marked' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    filter === tab.id
                      ? 'liquid-glass-selected text-white'
                      : 'liquid-glass text-white/75 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <p className="py-6 text-center text-sm text-white/60">
              No questions match this filter.
            </p>
          ) : (
            <div className="space-y-5">
              {filteredItems.map((item) => {
                const q = item.question;
                const userIdx = attempt.answers[q.id];
                const isCorrect = userIdx === q.correctIndex;
                const secs = attempt.timeSpent[q.id] ?? 0;

                return (
                  <article key={q.id} className="liquid-glass space-y-4 rounded-[24px] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-medium text-white">Q{q.id}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            isCorrect
                              ? 'bg-[#22C55E]/25 text-[#86EFAC]'
                              : 'bg-[#F43F5E]/25 text-[#FDA4AF]'
                          }`}
                        >
                          {isCorrect ? 'Correct' : userIdx === undefined ? 'Skipped' : 'Wrong'}
                        </span>
                        {markedSet.has(q.id) && (
                          <span className="rounded-full bg-[#F59E0B]/25 px-2.5 py-0.5 text-xs font-medium text-[#FCD34D]">
                            Marked
                          </span>
                        )}
                      </div>
                      <span
                        className={`font-mono text-xs ${
                          secs > 90 ? 'text-[#FDA4AF]' : 'text-white/60'
                        }`}
                      >
                        Time: {formatSecondsMMSS(secs)}
                      </span>
                    </div>

                    {item.section === 'B' && item.caselet && (
                      <div className="liquid-glass space-y-3 rounded-2xl p-4">
                        <div className="text-xs font-medium text-white/75">
                          {item.caselet.caseletId}: {item.caselet.bossName}
                        </div>
                        <p className="whitespace-pre-line text-sm leading-relaxed text-white/85">
                          {item.caselet.directions}
                        </p>
                        {item.caselet.tables.map((tbl, tIdx) => (
                          <StructuredTable key={tIdx} table={tbl} />
                        ))}
                      </div>
                    )}

                    <p className="whitespace-pre-line text-base leading-relaxed text-white">
                      {q.question}
                    </p>

                    <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                      <div className="liquid-glass rounded-xl px-3.5 py-2.5">
                        <span className="text-xs text-white/60">Your Answer: </span>
                        <span className={isCorrect ? 'text-[#86EFAC]' : 'text-[#FDA4AF]'}>
                          {userIdx !== undefined ? q.options[userIdx] : 'Unanswered'}
                        </span>
                      </div>
                      <div className="liquid-glass-selected rounded-xl px-3.5 py-2.5 ring-1 ring-[#22C55E]/50">
                        <span className="text-xs text-white/75">Correct Answer: </span>
                        <span className="font-medium text-[#86EFAC]">
                          {q.options[q.correctIndex]}
                        </span>
                      </div>
                    </div>

                    <div className="liquid-glass rounded-xl px-4 py-3 text-sm leading-relaxed text-white/90">
                      <strong className="font-medium text-white">PDF Shortcut: </strong>
                      {q.shortcut}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
