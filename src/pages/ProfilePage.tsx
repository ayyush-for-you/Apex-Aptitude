import { useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { PressButton } from '../components/PressButton';
import { useAppState } from '../context/AppStateContext';
import { formatXpValue, getLevelFromTotalXp, getRankForLevel } from '../lib/scoring';

export function ProfilePage() {
  const { profile, attempts, setNickname, resetAll } = useAppState();
  const [nameInput, setNameInput] = useState(profile.nickname);
  const [savedToast, setSavedToast] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const { level, xpIntoLevel, xpForNextLevel } = getLevelFromTotalXp(profile.totalXp);
  const rank = getRankForLevel(level);
  const xpPct = Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100));

  const bestScore = attempts.reduce((max, a) => Math.max(max, a.score), 0);
  const avgAccuracy =
    attempts.length > 0
      ? (attempts.reduce((sum, a) => sum + a.accuracy, 0) / attempts.length).toFixed(1)
      : '0.0';

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    setNickname(nameInput);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="space-y-6">
      <section className="liquid-glass-panel rounded-[32px] p-6">
        <h1 className="text-[28px] font-normal tracking-tight text-white">Profile</h1>
        <p className="mt-1 text-sm text-white/65">
          Local player profile, progression details, and storage management.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="liquid-glass-panel space-y-5 rounded-[32px] p-6 lg:col-span-6">
          <h2 className="text-sm font-medium text-white/80">Identity &amp; Rank</h2>

          <form onSubmit={handleSaveNickname} className="space-y-2">
            <label htmlFor="profile-nickname" className="block text-xs font-medium text-white/70">
              Nickname (included in copied challenge cards)
            </label>
            <div className="flex gap-2">
              <input
                id="profile-nickname"
                type="text"
                maxLength={32}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="liquid-glass min-w-0 flex-1 rounded-full px-4 py-2 text-sm text-white"
              />
              <PressButton type="submit" variant="primary">
                {savedToast ? <Check className="h-4 w-4" /> : null}
                <span>{savedToast ? 'Saved' : 'Save'}</span>
              </PressButton>
            </div>
          </form>

          <div className="liquid-glass rounded-[24px] p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white">
                {rank} (Level {level})
              </span>
              <span className="font-mono text-xs text-white/75">
                Total XP: {formatXpValue(profile.totalXp)}
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-[#22C55E]" style={{ width: `${xpPct}%` }} />
            </div>
            <div className="mt-1.5 font-mono text-xs text-white/60">
              {formatXpValue(xpIntoLevel)} / {xpForNextLevel} XP to Level {level + 1}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="liquid-glass rounded-2xl p-3.5">
              <div className="text-xs text-white/55">Attempts</div>
              <div className="mt-1 font-mono text-lg font-medium text-white">{attempts.length}</div>
            </div>
            <div className="liquid-glass rounded-2xl p-3.5">
              <div className="text-xs text-white/55">Best Score</div>
              <div className="mt-1 font-mono text-lg font-medium text-white">
                {attempts.length > 0 ? `${bestScore}/80` : '0/80'}
              </div>
            </div>
            <div className="liquid-glass rounded-2xl p-3.5">
              <div className="text-xs text-white/55">Avg Accuracy</div>
              <div className="mt-1 font-mono text-lg font-medium text-white">{avgAccuracy}%</div>
            </div>
          </div>

          <div className="border-t border-white/15 pt-4">
            <PressButton type="button" variant="danger" onClick={() => setResetModalOpen(true)}>
              <Trash2 className="h-4 w-4" />
              <span>Reset all data</span>
            </PressButton>
            <p className="mt-2 text-xs text-white/55">
              Clears nickname, XP, attempt history, saved friend comparisons, and active simulator progress from this browser.
            </p>
          </div>
        </section>

        <section className="liquid-glass-panel space-y-4 rounded-[32px] p-6 lg:col-span-6">
          <h2 className="text-sm font-medium text-white/80">How scoring works</h2>
          <div className="space-y-3 text-sm leading-relaxed text-white/75">
            <div>
              <h3 className="font-medium text-white">Exam Score</h3>
              <p>
                Your score is the exact count of correct answers out of 80. No negative marking applies, and streaks never alter your exam score.
              </p>
            </div>
            <div>
              <h3 className="font-medium text-white">Neural Overdrive Points</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                <li>Match Points: 10 per correct answer.</li>
                <li>
                  Speed Bonus: 5 per correct answer completed in under 60 seconds, multiplied by your current streak multiplier.
                </li>
                <li>
                  Streak Multipliers: 3 fast correct answers give x1.5, 5 give x2, and 8 give x3 (applied to speed bonus points only).
                </li>
                <li>
                  Section B Boss Bonus: 20 Match Points for 4 of 5 correct in a caselet, or 40 Match Points for 5 of 5 correct.
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-white">XP, Levels, and Ranks</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                <li>Neural Overdrive XP = Match Points + Speed Bonus.</li>
                <li>120-Minute Simulator XP = 5 per correct answer.</li>
                <li>Advancing from Level n to Level n+1 requires 100 x n XP.</li>
                <li>
                  Ranks: Levels 1-4 Aspirant, 5-9 Candidate, 10-14 Analyst, 15-19 Strategist, 20+ Topper.
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      <ConfirmModal
        open={resetModalOpen}
        title="Reset all local data?"
        description="This permanently deletes your nickname, XP, level, attempt history, pasted friend comparisons, and any active simulator progress on this browser."
        confirmLabel="Reset Everything"
        confirmVariant="danger"
        onConfirm={() => {
          resetAll();
          setNameInput('Aspirant');
          setResetModalOpen(false);
        }}
        onCancel={() => setResetModalOpen(false)}
      />
    </div>
  );
}
