import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PressButton } from '../components/PressButton';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="liquid-glass-panel mx-auto max-w-lg rounded-[32px] p-8 text-center">
      <div className="font-mono text-sm font-medium text-white/60">404</div>
      <h1 className="mt-2 text-2xl font-normal text-white">Page not found</h1>
      <p className="mt-2 text-sm text-white/70">
        The page you requested does not exist on APEX APTITUDE.
      </p>
      <PressButton type="button" className="mt-6" onClick={() => navigate('/')}>
        <span>Back to Mock Sets</span>
        <ArrowRight className="h-4 w-4" />
      </PressButton>
    </div>
  );
}
