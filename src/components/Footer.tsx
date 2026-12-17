import { Link } from 'react-router-dom';

export function Footer({ compact = false }: { compact?: boolean }) {
  return (
    <footer
      className={`border-t border-white/15 bg-slate-950/25 text-xs text-white/70 backdrop-blur-md ${
        compact ? 'px-4 py-2.5' : 'px-6 py-4'
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-medium tracking-wide text-white/90">APEX APTITUDE</span>
          <span>Contact: [CONTACT EMAIL]</span>
        </div>
        <nav aria-label="Legal navigation" className="flex items-center gap-5">
          <Link to="/privacy" className="text-white/80 hover:text-white">
            Privacy Policy
          </Link>
          <Link to="/terms" className="text-white/80 hover:text-white">
            Terms and Conditions
          </Link>
        </nav>
      </div>
    </footer>
  );
}
