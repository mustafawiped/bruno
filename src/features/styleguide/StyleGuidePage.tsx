import { useState } from 'react';
import { PROFESSIONS } from '../../content/professions';
import type { OutfitId } from '../../content/types';
import { Button3D } from '../../components/Button3D';
import { HexNode } from '../../components/HexNode';
import { Heart, HoneyDrop, TeaGlass } from '../../components/icons';
import { ProgressBar } from '../../components/ProgressBar';
import { cx } from '../../lib/cx';
import { BrunoMascot } from '../../mascot/BrunoMascot';
import type { BrunoMood } from '../../mascot/moods';

const MOODS: BrunoMood[] = ['idle', 'wave', 'listening', 'thinking', 'talking', 'happy', 'surprised', 'oops', 'celebrate', 'proud', 'sleepy'];

/** Dev-only living style guide (spec §9 `/tasarim`). */
export function StyleGuidePage() {
  const [outfit, setOutfit] = useState<OutfitId>('developer');
  const [nonce, setNonce] = useState(0);
  return (
    <main className="mx-auto max-w-[1160px] px-4 py-8 sm:px-8">
      <h1 className="font-display text-4xl font-extrabold">Yaşayan stil rehberi</h1>
      <p className="mt-2 text-sis-700">Sadece geliştirme ortamında görünür.</p>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-extrabold">Kıyafetler</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(['none', ...PROFESSIONS.map((p) => p.id)] as OutfitId[]).map((o) => (
            <button key={o} type="button" onClick={() => setOutfit(o)} className={cx('chip3d !text-[15px]', o === outfit && '!border-turkuaz-500 !bg-turkuaz-50')}>
              {o === 'none' ? 'Kıyafetsiz' : PROFESSIONS.find((p) => p.id === o)?.nameTr}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-6">
          {PROFESSIONS.map((p) => (
            <figure key={p.id} className="rounded-2xl bg-sis-50 p-3 text-center">
              <BrunoMascot outfit={p.id} still />
              <figcaption className="mt-1 font-display text-sm font-bold">{p.nameTr}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-extrabold">Ruh halleri</h2>
          <Button3D size="sm" variant="secondary" onClick={() => setNonce((n) => n + 1)}>
            Tekrar oynat
          </Button3D>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {MOODS.map((m) => (
            <figure key={m} className="rounded-2xl bg-sis-50 p-3 text-center">
              <BrunoMascot mood={m} nonce={nonce} outfit={outfit} />
              <figcaption className="mt-1 font-display text-sm font-bold">{m}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-extrabold">Butonlar</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button3D>Kontrol et</Button3D>
            <Button3D variant="reward">Ödülü al</Button3D>
            <Button3D variant="danger">Anladım</Button3D>
            <Button3D variant="secondary">Atla</Button3D>
            <Button3D variant="ghost">Hesabım var</Button3D>
            <Button3D idle>Kontrol et</Button3D>
          </div>
        </div>
        <div>
          <h2 className="font-display text-2xl font-extrabold">Yol düğümleri</h2>
          <div className="mt-3 flex items-end gap-4">
            <HexNode state="done" />
            <HexNode state="current" />
            <HexNode state="locked" />
            <HexNode state="current" kind="scenario" size={96} />
            <HexNode state="current" filling />
          </div>
        </div>
        <div>
          <h2 className="font-display text-2xl font-extrabold">İlerleme</h2>
          <ProgressBar value={0.55} className="mt-4" />
          <ProgressBar value={0.75} combo className="mt-4" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-extrabold">İkonlar</h2>
          <div className="mt-3 flex items-end gap-4">
            <TeaGlass state="hot" steaming size={40} />
            <TeaGlass state="cold" size={40} />
            <HoneyDrop size={34} />
            <Heart size={36} />
          </div>
        </div>
      </section>
    </main>
  );
}
