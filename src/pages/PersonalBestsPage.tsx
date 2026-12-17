import { ArrowRight, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PressButton } from '../components/PressButton';
import { useAppState } from '../context/AppStateContext';
import { MOCK_SETS } from '../data/sets';
import { formatDateShort, formatDurationVerbose } from '../lib/format';
import type { AttemptRecord } from '../types/exam';

export function PersonalBestsPage() {
  const { attempts } = useAppState();
  const navigate = useNavigate();

  const bestBySet = new Map<string, AttemptRecord>();
  for (const a of attempts) {
    const prev = bestBySet.get(a.setId);
    if (
      !prev ||
      a.score > prev.score ||
      (a.score === prev.score && a.totalSeconds < prev.totalSeconds)
    ) {
      bestBySet.set(a.setId, a);
    }
  }

  return (
    <div className="space-y-6">
      <section className="liquid-glass-panel rounded-[32px] p-6">
        <h1 className="text-[28px] font-normal tracking-tight text-white">Personal Bests</h1>
        <p className="mt-1 text-sm text-white/65">
          Your highest scores per mock set and complete local attempt history.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {MOCK_SETS.map((setObj) => {
          const best = bestBySet.get(setObj.id);
          return (
            <div key={setObj.id} className="liquid-glass-panel rounded-[32px] p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-medium text-white">{setObj.title}</h2>
                  {setObj.subtitle && (
                    <span className="liquid-glass mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs text-white/80">
                      {setObj.subtitle}
                    </span>
                  )}
                </div>
                {best && <Trophy className="h-5 w-5 shrink-0 text-[#FCD34D]" />}
              </div>

              {best ? (
                <div className="mt-4 space-y-3">
                  <div className="liquid-glass grid grid-cols-3 gap-2 rounded-2xl p-3.5">
                    <div>
                      <div className="text-xs text-white/55">Best Score</div>
                      <div className="font-mono text-lg font-medium text-[#FCD34D]">
                        {best.score}/80
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-white/55">Accuracy</div>
                      <div className="font-mono text-lg font-medium text-white">
                        {best.accuracy}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-white/55">Time</div>
                      <div className="font-mono text-sm font-medium text-white/90">
                        {formatDurationVerbose(best.totalSeconds)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-white/60">
                    <span>
                      {best.mode === 'overdrive' ? 'Neural Overdrive' : 'Simulator'} |{' '}
                      {formatDateShort(best.completedAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate(`/results/${best.id}`)}
                      className="inline-flex items-center gap-1 font-medium text-white hover:underline"
                    >
                      <span>View Result</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="liquid-glass mt-4 flex items-center justify-between rounded-2xl p-4">
                  <span className="text-sm text-white/60">No attempts yet</span>
                  <PressButton
                    type="button"
                    variant="primary"
                    className="px-4 py-1.5 text-xs"
                    onClick={() => navigate(`/arena/${setObj.id}?mode=overdrive`)}
                  >
                    Start
                  </PressButton>
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section className="liquid-glass-panel rounded-[32px] p-6">
        <h2 className="text-sm font-medium text-white/80">All Local Attempts</h2>
        {attempts.length === 0 ? (
          <p className="mt-3 text-sm text-white/60">
            No completed attempts stored on this device yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/15 text-left text-xs text-white/55">
                  <th className="py-2.5 pr-4 font-medium">Set</th>
                  <th className="py-2.5 pr-4 font-medium">Mode</th>
                  <th className="py-2.5 pr-4 text-right font-medium">Score</th>
                  <th className="py-2.5 pr-4 text-right font-medium">Time</th>
                  <th className="py-2.5 pr-4 font-medium">Date</th>
                  <th className="py-2.5 text-right font-medium">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 pr-4 font-medium text-white">{a.setTitle}</td>
                    <td className="py-3 pr-4 text-white/80">
                      {a.mode === 'overdrive' ? 'Neural Overdrive' : 'Simulator'}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono text-white">
                      {a.score}/80
                    </td>
                    <td className="py-3 pr-4 text-right font-mono text-white/80">
                      {formatDurationVerbose(a.totalSeconds)}
                    </td>
                    <td className="py-3 pr-4 text-white/60">{formatDateShort(a.completedAt)}</td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => navigate(`/results/${a.id}`)}
                        className="text-xs font-medium text-white hover:underline"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
