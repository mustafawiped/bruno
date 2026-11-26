import { Navigate, Outlet } from 'react-router';
import { useSession } from '../stores/session';
import { useDelayedFlag } from '../hooks/useNow';
import { BrunoMascot } from '../mascot/BrunoMascot';

export function FullScreenLoader({ text = 'Bruno hazırlanıyor…' }: { text?: string }) {
  const visible = useDelayedFlag(300);
  if (!visible) return <div className="min-h-dvh" />;
  return (
    <div className="grid min-h-dvh place-items-center" role="status">
      <div className="flex flex-col items-center gap-3">
        <div className="w-28">
          <BrunoMascot mood="thinking" />
        </div>
        <p className="font-display text-lg font-bold text-sis-700">{text}</p>
      </div>
    </div>
  );
}

/** App routes need an onboarded profile (spec §9: otherwise go to /baslangic). */
export function RequireProfile() {
  const status = useSession((s) => s.status);
  const profile = useSession((s) => s.profile);
  if (status !== 'ready') return <FullScreenLoader />;
  if (!profile) return <Navigate to="/baslangic" replace />;
  return <Outlet />;
}
