import { LinkButton } from '../components/Button3D';
import { BrunoMascot } from '../mascot/BrunoMascot';
import { useSession } from '../stores/session';

export function NotFound() {
  const hasProfile = useSession((s) => Boolean(s.profile));
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="flex max-w-sm flex-col items-center text-center">
        <div className="w-40">
          <BrunoMascot mood="thinking" />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold">Bu sayfa yok</h1>
        <p className="mt-2 text-lg text-sis-700">Adres yanlış olabilir ya da sayfa taşınmış. Bruno seni kaldığın yere götürsün.</p>
        <LinkButton to={hasProfile ? '/ogren' : '/'} className="mt-6">
          {hasProfile ? 'Öğrenmeye dön' : 'Ana sayfaya dön'}
        </LinkButton>
      </div>
    </main>
  );
}
