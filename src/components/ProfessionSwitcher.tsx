import { useState } from 'react';
import { useNavigate } from 'react-router';
import { CaretDownIcon } from '@phosphor-icons/react';
import { PROFESSIONS, professionMeta } from '../content/professions';
import type { ProfessionId } from '../content/types';
import { BrunoMascot } from '../mascot/BrunoMascot';
import { useSession } from '../stores/session';
import { cx } from '../lib/cx';
import { Button3D } from './Button3D';
import { Modal } from './Modal';

/** Current profession + switch dialog (spec §14.6: switching keeps per-profession progress). */
export function ProfessionSwitcher({ variant }: { variant: 'bar' | 'card' }) {
  const profile = useSession((s) => s.profile);
  const switchProfession = useSession((s) => s.switchProfession);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<ProfessionId | null>(null);
  if (!profile) return null;
  const current = professionMeta(profile.professionId);

  const close = () => {
    setOpen(false);
    setPending(null);
  };
  const confirm = async () => {
    if (!pending) return;
    await switchProfession(pending);
    close();
    navigate('/ogren');
  };

  return (
    <>
      {variant === 'bar' ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex min-h-11 min-w-0 items-center gap-1.5 rounded-xl px-1.5 font-display text-[15px] font-bold"
          aria-label={`Meslek: ${current.nameTr}. Değiştir`}
        >
          <span className="w-8 shrink-0">
            <BrunoMascot outfit={profile.professionId} still />
          </span>
          <span className="truncate">{current.nameTr}</span>
          <CaretDownIcon size={16} weight="bold" className="shrink-0 text-sis-500" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="card-lip flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-sis-50"
        >
          <span className="w-12 shrink-0">
            <BrunoMascot outfit={profile.professionId} still />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display font-bold">{current.nameTr}</span>
            <span className="block text-sm text-turkuaz-700">Mesleği değiştir</span>
          </span>
        </button>
      )}

      <Modal open={open} onClose={close} title="Meslek değiştir">
        {pending ? (
          <div className="text-center">
            <div className="mx-auto w-28">
              <BrunoMascot outfit={pending} mood="proud" />
            </div>
            <h2 className="mt-2 text-2xl font-extrabold">{professionMeta(pending).nameTr} yoluna geçiyorsun</h2>
            <p className="mt-2 text-sis-700">{current.nameTr} ilerlemen kayıtlı kalır; istediğin zaman geri dönebilirsin.</p>
            <div className="mt-6 grid gap-3">
              <Button3D onClick={confirm}>Geç</Button3D>
              <Button3D variant="ghost" onClick={() => setPending(null)}>
                Vazgeç
              </Button3D>
            </div>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-extrabold">Meslek değiştir</h2>
            <ul className="no-scrollbar mt-4 grid max-h-[60dvh] grid-cols-2 gap-2 overflow-y-auto pb-1">
              {PROFESSIONS.map((p) => {
                const active = p.id === profile.professionId;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => !active && setPending(p.id)}
                      aria-current={active ? 'true' : undefined}
                      className={cx(
                        'choice3d h-full !min-h-[64px] !flex-col !items-start !gap-1 !p-2 !text-[15px] min-[440px]:!flex-row min-[440px]:!items-center min-[440px]:!gap-2',
                        active && '!border-turkuaz-500 !bg-turkuaz-50',
                      )}
                    >
                      <span className="w-10 shrink-0">
                        <BrunoMascot outfit={p.id} still />
                      </span>
                      <span className="leading-tight">{p.nameTr}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Modal>
    </>
  );
}
