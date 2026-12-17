import { useState } from 'react';
import { Check, Layers, Pencil, Timer, Trophy, User, Users } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { formatXpValue, getLevelFromTotalXp, getRankForLevel } from '../lib/scoring';
import { Footer } from './Footer';
import { LiquidBackdrop } from './LiquidBackdrop';
import { VoiceAudioOrb } from './VoiceAudioOrb';

const NAV_ITEMS = [
  { to: '/', label: 'Sets', sub: 'Mock Lobby', icon: Layers },
  { to: '/bests', label: 'Personal Bests', sub: 'Score Records', icon: Trophy },
  { to: '/friends', label: 'Friend Results', sub: 'Challenge Codes', icon: Users },
  { to: '/profile', label: 'Profile', sub: 'Scoring & Data', icon: User },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const { profile, setNickname, toggleMuted } = useAppState();
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(profile.nickname);

  const { level, xpIntoLevel, xpForNextLevel } = getLevelFromTotalXp(profile.totalXp);
  const rank = getRankForLevel(level);
  const xpPct = Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100));

  const commitName = () => {
    setNickname(draftName);
    setEditingName(false);
  };

  return (
    <div className="relative flex min-h-screen flex-col text-white">
      <LiquidBackdrop />

      {/* Top Glass Header */}
      <header className="sticky top-0 z-30 border-b border-white/15 bg-slate-950/25 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="liquid-glass inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-xs font-medium text-white/90"
            >
              <Timer className="h-3 w-3 text-white/80" />
              <span>APEX APTITUDE</span>
            </Link>

            <div className="liquid-glass flex items-center gap-2 rounded-full px-3.5 py-1.5">
              {editingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    commitName();
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    maxLength={32}
                    aria-label="Edit nickname"
                    autoFocus
                    className="w-28 rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-xs text-white"
                  />
                  <button
                    type="submit"
                    aria-label="Save nickname"
                    className="rounded-full bg-white p-1 text-gray-800"
                  >
                    <Check className="h-3 w-3" />
                  </button>
                </form>
              ) : (
                <>
                  <span className="text-xs text-white/80">
                    Hello, <strong className="font-medium text-white">{profile.nickname}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(profile.nickname);
                      setEditingName(true);
                    }}
                    aria-label="Edit nickname"
                    className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="liquid-glass flex items-center gap-3 rounded-full px-3.5 py-1.5">
              <span className="text-xs font-medium text-white/85">{rank}</span>
              <span className="font-mono text-xs font-medium text-white">Lv {level}</span>
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/15 sm:w-24">
                  <div className="h-full rounded-full bg-[#22C55E]" style={{ width: `${xpPct}%` }} />
                </div>
                <span className="font-mono text-xs text-white/75 tabular-nums">
                  {formatXpValue(xpIntoLevel)}/{xpForNextLevel}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleMuted}
              aria-label={profile.muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white/85 hover:bg-white/10"
            >
              <span>{profile.muted ? 'Muted' : 'Sound On'}</span>
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/10 px-4 py-2 lg:hidden"
        >
          <div className="flex flex-wrap items-center gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'liquid-glass-selected text-white'
                        : 'liquid-glass text-white/75 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Desktop Left Spatial Rail + Main Glass Stage */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-4 py-6 lg:px-6">
        <aside className="hidden w-60 shrink-0 lg:block" aria-label="Workspace navigation">
          <div className="sticky top-24 space-y-5">
            <nav aria-label="Main navigation" className="liquid-glass-panel rounded-[32px] p-3.5">
              <div className="mb-3 px-2 text-[11px] font-medium tracking-wider text-white/50 uppercase">
                Navigation
              </div>
              <div className="space-y-2">
                {NAV_ITEMS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-[22px] px-3.5 py-3 transition-all ${
                          isActive
                            ? 'liquid-glass-selected text-white'
                            : 'liquid-glass text-white/75 hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                              isActive ? 'bg-white text-gray-800' : 'bg-white/10 text-white/80'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[11px] font-medium text-white/50">
                              0{idx + 1}
                            </div>
                            <div className="text-sm font-medium leading-tight text-white">
                              {item.label}
                            </div>
                          </div>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </nav>

            <div className="liquid-glass-panel flex flex-col items-center rounded-[32px] py-6">
              <VoiceAudioOrb muted={profile.muted} onToggle={toggleMuted} />
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <Footer />
    </div>
  );
}
