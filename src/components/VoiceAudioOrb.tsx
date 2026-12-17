interface VoiceAudioOrbProps {
  muted: boolean;
  onToggle: () => void;
  label?: string;
}

export function VoiceAudioOrb({ muted, onToggle, label }: VoiceAudioOrbProps) {
  return (
    <div className="relative flex flex-col items-center justify-center">
      <div
        className="voice-gold-glow pointer-events-none absolute -inset-6 rounded-full"
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={muted ? 'Unmute audio feedback' : 'Mute audio feedback'}
        className="liquid-glass relative flex h-16 w-16 items-center justify-center rounded-full transition-transform active:scale-95"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={muted ? 'opacity-45' : 'opacity-100'}
        >
          <line x1="4" y1="9" x2="4" y2="15" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <line x1="8" y1="6" x2="8" y2="18" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="4" x2="12" y2="20" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="7" x2="16" y2="17" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="10" x2="20" y2="14" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <span className="relative mt-2 text-xs font-medium text-white/70">
        {label ?? (muted ? 'muted' : 'sound')}
      </span>
    </div>
  );
}
