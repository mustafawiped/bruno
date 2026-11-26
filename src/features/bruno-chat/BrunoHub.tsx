import { Link } from 'react-router';
import { ChatCircleDotsIcon, CheckCircleIcon, EnvelopeSimpleIcon } from '@phosphor-icons/react';
import { professionMeta } from '../../content/professions';
import { LinkButton } from '../../components/Button3D';
import { BrunoBubble } from '../../components/BrunoBubble';
import { BrunoMascot } from '../../mascot/BrunoMascot';
import { useBrunoMood } from '../../mascot/useBrunoMood';
import { contentService } from '../../services/content/contentService';
import { useSession } from '../../stores/session';
import { useEffect } from 'react';

export function BrunoHub() {
  const profile = useSession((s) => s.profile)!;
  const snapshot = useSession((s) => s.snapshot);
  const meta = professionMeta(profile.professionId);
  const scenarios = contentService.scenariosFor(profile.professionId);
  const done = snapshot?.byProfession[profile.professionId]?.completedScenarios ?? [];
  const bruno = useBrunoMood('idle');

  useEffect(() => {
    const t = window.setTimeout(() => bruno.play('wave'), 300);
    return () => window.clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="mx-auto max-w-[760px] px-4 pt-4 sm:px-6 lg:pt-2">
      <h1 className="font-display text-[32px] font-extrabold leading-tight sm:text-[40px]">Bruno ile konuş</h1>
      <BrunoBubble className="mt-4" mood={bruno.mood} nonce={bruno.nonce} outfit={profile.professionId} brunoWidth={120}>
        <p className="text-[17px] font-semibold leading-snug">
          Selam {profile.name}. Senin için rol yapabilir, sorularını yanıtlayabilir ya da e-postanı düzeltebilirim.
        </p>
      </BrunoBubble>

      <section className="mt-8" aria-labelledby="senaryolar">
        <h2 id="senaryolar" className="font-display text-2xl font-extrabold">
          {meta.nameTr} senaryoları
        </h2>
        {scenarios.length === 0 ? (
          <div className="card-lip mt-4 p-5">
            <p className="font-display text-lg font-bold">Bu meslek için senaryolar yakında</p>
            <p className="mt-1 text-sis-700">Şimdilik serbest sohbette soru sorabilir, e-posta atölyesinde taslaklarını düzeltebilirsin.</p>
          </div>
        ) : (
          <ul className="mt-4 grid gap-3">
            {scenarios.map((s) => {
              const finished = done.includes(s.id);
              return (
                <li key={s.id} className="overflow-hidden rounded-[24px] bg-ink text-white">
                  <div className="flex items-center gap-4 p-4 sm:p-5">
                    <div className="w-20 shrink-0 sm:w-24">
                      <BrunoMascot outfit={s.outfit} still />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-xl font-extrabold leading-tight">{s.titleTr}</h3>
                      <p className="mt-1 text-[15px] text-sis-300">{s.roleTr}</p>
                      <p className="mt-1 text-[15px] text-white/85">{s.descTr}</p>
                      {finished && (
                        <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-turkuaz-300">
                          <CheckCircleIcon size={18} weight="fill" /> Tamamladın
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-end border-t border-white/10 px-4 py-3 sm:px-5">
                    <LinkButton to={`/bruno/senaryo/${s.id}`} size="sm">
                      {finished ? 'Tekrar oyna' : 'Senaryoyu başlat'}
                    </LinkButton>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="Diğer araçlar">
        <Link to="/bruno/sohbet" className="card-lip flex items-start gap-4 p-5 transition-colors hover:border-turkuaz-300">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-turkuaz-50 text-turkuaz-700">
            <ChatCircleDotsIcon size={28} weight="fill" />
          </span>
          <span>
            <span className="block font-display text-lg font-bold">Serbest sohbet</span>
            <span className="block text-sis-700">İş İngilizcesiyle ilgili ne istersen sor.</span>
          </span>
        </Link>
        <Link to="/bruno/eposta" className="card-lip flex items-start gap-4 p-5 transition-colors hover:border-turkuaz-300">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-bal-50 text-bal-700">
            <EnvelopeSimpleIcon size={28} weight="fill" />
          </span>
          <span>
            <span className="block font-display text-lg font-bold">E-posta atölyesi</span>
            <span className="block text-sis-700">Taslağını yapıştır; Bruno düzeltsin ve nedenini anlatsın.</span>
          </span>
        </Link>
      </section>
    </div>
  );
}
