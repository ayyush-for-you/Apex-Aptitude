import { useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { PressButton } from '../components/PressButton';
import { useAppState } from '../context/AppStateContext';
import { getMockSetById } from '../data/sets';
import { decodeChallengeCode } from '../lib/challengeCode';
import { formatDateShort, formatDurationVerbose } from '../lib/format';

export function FriendResultsPage() {
  const { attempts, friends, addFriendComparison, removeFriendComparison } = useAppState();
  const [codeInput, setCodeInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = decodeChallengeCode(codeInput);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError(null);
    addFriendComparison({
      id: `fr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      addedAt: new Date().toISOString(),
      code: codeInput.trim(),
      payload: res.payload,
    });
    setCodeInput('');
  };

  return (
    <div className="space-y-6">
      <section className="liquid-glass-panel rounded-[32px] p-6">
        <h1 className="text-[28px] font-normal tracking-tight text-white">Friend Results</h1>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-white/70">
          Compare your local best scores against challenge codes shared by friends. Challenge codes are for friendly comparison and are not tamper-proof.
        </p>
      </section>

      <section className="liquid-glass-panel rounded-[32px] p-6">
        <h2 className="text-sm font-medium text-white/80">Add Challenge Code</h2>
        <form onSubmit={handleAdd} className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="Paste APEX1... challenge code"
            aria-label="Paste challenge code"
            className="liquid-glass min-w-0 flex-1 rounded-full px-4 py-2.5 font-mono text-xs text-white placeholder:text-white/40"
          />
          <PressButton type="submit" variant="primary">
            <span>Compare</span>
            <ArrowRight className="h-4 w-4" />
          </PressButton>
        </form>
        {error && (
          <p className="mt-2.5 text-xs text-[#FDA4AF]" role="alert">
            {error}
          </p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-medium text-white/80">Saved Comparisons</h2>
        {friends.length === 0 ? (
          <div className="liquid-glass-panel rounded-[32px] p-6 text-sm text-white/60">
            No friend challenge codes pasted yet. Paste a code above to view a side-by-side comparison.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {friends.map((entry) => {
              const setObj = getMockSetById(entry.payload.setId);
              const myAttempts = attempts.filter((a) => a.setId === entry.payload.setId);
              const myBest = myAttempts.reduce<(typeof myAttempts)[0] | null>((best, curr) => {
                if (!best) return curr;
                if (curr.score > best.score) return curr;
                if (curr.score === best.score && curr.totalSeconds < best.totalSeconds) return curr;
                return best;
              }, null);

              return (
                <article
                  key={entry.id}
                  className="liquid-glass-panel rounded-[32px] p-6"
                >
                  <div className="flex items-start justify-between gap-3 border-b border-white/15 pb-3">
                    <div>
                      <div className="text-sm font-medium text-white">
                        {entry.payload.name} vs You
                      </div>
                      <div className="mt-0.5 text-xs text-white/55">
                        {setObj?.title ?? entry.payload.setId} | Added {formatDateShort(entry.addedAt)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFriendComparison(entry.id)}
                      aria-label="Remove comparison"
                      className="liquid-glass rounded-full p-2 text-white/60 hover:text-[#FDA4AF]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                    <div className="text-white/55">Metric</div>
                    <div className="text-right font-medium text-white/85">
                      {entry.payload.name}
                    </div>
                    <div className="text-right font-medium text-white/85">Your Best</div>

                    <div className="text-white/75">Score</div>
                    <div className="text-right font-mono text-white">
                      {entry.payload.score}/80
                    </div>
                    <div className="text-right font-mono text-white">
                      {myBest ? `${myBest.score}/80` : 'No attempt'}
                    </div>

                    <div className="text-white/75">Time</div>
                    <div className="text-right font-mono text-white/85">
                      {formatDurationVerbose(entry.payload.seconds)}
                    </div>
                    <div className="text-right font-mono text-white/85">
                      {myBest ? formatDurationVerbose(myBest.totalSeconds) : 'No attempt'}
                    </div>

                    <div className="text-white/75">Bosses</div>
                    <div className="text-right font-mono text-white/85">
                      {entry.payload.bosses}/8
                    </div>
                    <div className="text-right font-mono text-white/85">
                      {myBest ? `${myBest.bossesCleared}/8` : 'No attempt'}
                    </div>

                    <div className="text-white/75">Max Streak</div>
                    <div className="text-right font-mono text-white/85">
                      {entry.payload.maxStreak}
                    </div>
                    <div className="text-right font-mono text-white/85">
                      {myBest ? myBest.maxStreak : 'No attempt'}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
