import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { PROFESSIONS } from '../../content/professions';
import { LinkButton } from '../../components/Button3D';
import { CheckIcon } from '../../components/icons';
import { springs } from '../../design/motion';
import { cx } from '../../lib/cx';
import { BrunoMark, Wordmark } from '../../mascot/BrunoMark';
import { BrunoMascot } from '../../mascot/BrunoMascot';
import { useBrunoMood } from '../../mascot/useBrunoMood';
import { useSession } from '../../stores/session';

const CYCLE_MS = 3500;

export function LandingPage() {
  const hasProfile = useSession((s) => Boolean(s.profile));
  return (
    <div className="min-h-dvh bg-white">
      <header className="mx-auto flex max-w-[1160px] items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-6">
        <Link to="/" className="flex items-center gap-2" aria-label="Bruno ana sayfa">
          <BrunoMark size={36} />
          <Wordmark className="text-[28px] leading-none sm:text-[30px]" />
        </Link>
        <nav className="flex items-center gap-2" aria-label="Hesap">
          {hasProfile ? (
            <LinkButton to="/ogren" size="sm">
              <span className="sm:hidden">Devam et</span>
              <span className="hidden sm:inline">Öğrenmeye devam et</span>
            </LinkButton>
          ) : (
            <>
              <LinkButton to="/ogren" variant="ghost" size="sm" className="hidden sm:inline-flex">
                Hesabım var
              </LinkButton>
              <LinkButton to="/baslangic" size="sm">
                Mesleğini seç
              </LinkButton>
            </>
          )}
        </nav>
      </header>
      <main>
        <Hero hasProfile={hasProfile} />
        <ProfessionGrid />
        <HowItWorks />
        <ScenarioPreview />
        <FinalCta hasProfile={hasProfile} />
      </main>
      <footer className="mx-auto flex max-w-[1160px] flex-col gap-2 px-4 pb-10 pt-6 text-sm text-sis-700 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span className="flex items-center gap-2">
          <BrunoMark size={22} /> Bruno, 2026
        </span>
        <span>Bu sürüm bir önizlemedir; yapay zekâ yanıtları şimdilik örnek senaryolardan gelir.</span>
      </footer>
    </div>
  );
}

/* ---------- hero: the one orchestrated moment ---------- */

function Hero({ hasProfile }: { hasProfile: boolean }) {
  const [index, setIndex] = useState(-1);
  const [auto, setAuto] = useState(true);
  const bruno = useBrunoMood('idle');
  const current = index >= 0 ? PROFESSIONS[index] : null;

  useEffect(() => {
    const t = window.setTimeout(() => bruno.play('wave'), 450);
    return () => window.clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % PROFESSIONS.length), index < 0 ? 2600 : CYCLE_MS);
    return () => window.clearTimeout(t);
  }, [index, auto]);

  const choose = (i: number) => {
    setAuto(false);
    setIndex(i);
    bruno.play('proud');
  };

  return (
    <section className="mx-auto grid max-w-[1160px] grid-cols-[minmax(0,1fr)] items-center gap-6 px-4 pb-12 pt-2 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-12 lg:pb-20 lg:pt-6">
      <div className="order-2 lg:order-1">
        <h1 className="max-w-[13ch] font-display text-[44px] font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-[60px] lg:text-[72px]">
          Genel İngilizce değil, işinin İngilizcesi.
        </h1>
        <p className="mt-5 max-w-[46ch] text-lg text-sis-700 sm:text-xl">
          Bruno, mesleğine özel cümlelerle günde 10 dakika pratik yaptırır. Gerçek iş durumlarını yapay zekâyla seninle canlandırır.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={hasProfile ? '/ogren' : '/baslangic'} className="sm:min-w-[220px]">
            {hasProfile ? 'Öğrenmeye devam et' : 'Mesleğini seç'}
          </LinkButton>
          {!hasProfile && (
            <LinkButton to="/ogren" variant="secondary" className="sm:min-w-[180px]">
              Hesabım var
            </LinkButton>
          )}
        </div>
      </div>

      <div className="order-1 flex flex-col items-center rounded-[40px] bg-sis-50 px-4 pb-5 pt-6 lg:order-2 lg:px-8 lg:pt-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={current?.id ?? 'bruno'}
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={springs.snappy}
            className="rounded-full bg-turkuaz-100 px-3 py-1.5 font-display text-sm font-bold text-turkuaz-900"
          >
            {current?.brunoTitle ?? 'Bruno'}
          </motion.span>
        </AnimatePresence>
        <div className="bubble mt-3 min-h-[88px] w-full max-w-[380px]" data-tail="down" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current?.id ?? 'hello'}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {current ? (
                <>
                  <p lang="en" className="text-[19px] font-semibold leading-snug">
                    {current.sampleLine.en}
                  </p>
                  <p className="mt-1 text-[15px] text-sis-700">{current.sampleLine.tr}</p>
                </>
              ) : (
                <p className="text-[18px] font-semibold leading-snug">Selam, ben Bruno. 40 meslekte çalıştım; hepsinin İngilizcesini biliyorum.</p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <motion.div
          className="mt-3 w-[220px] sm:w-[280px] lg:w-[320px]"
          initial={{ scale: 0.6, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ ...springs.bouncy, delay: 0.1 }}
        >
          <BrunoMascot mood={bruno.mood} nonce={bruno.nonce} outfit={current?.id ?? 'none'} trackPointer label="Bruno" />
        </motion.div>
        <div className="no-scrollbar -mx-4 mt-3 flex w-[calc(100%+2rem)] gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:w-full lg:flex-wrap lg:justify-center lg:overflow-visible lg:px-0">
          {PROFESSIONS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => choose(i)}
              aria-pressed={index === i}
              className={cx(
                'shrink-0 rounded-full border-2 px-3 py-1.5 font-display text-sm font-bold transition-colors',
                index === i ? 'border-turkuaz-500 bg-turkuaz-50 text-turkuaz-900' : 'border-sis-200 bg-white text-sis-700 hover:border-sis-300',
              )}
            >
              {p.nameTr}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- professions ---------- */

function ProfessionGrid() {
  return (
    <section className="bg-sis-50 py-14 lg:py-20" aria-labelledby="meslekler">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-8">
        <h2 id="meslekler" className="max-w-[22ch] font-display text-[32px] font-extrabold leading-[1.05] sm:text-[44px]">
          12 meslek, her birinin kendi İngilizcesi
        </h2>
        <p className="mt-3 max-w-[56ch] text-lg text-sis-700">
          Yazılımcı standup'ta, doktor anamnezde, bilgisayarcı help desk hattında farklı İngilizce konuşur. Bruno her birinin kıyafetini giyer.
        </p>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {PROFESSIONS.map((p) => (
            <li key={p.id}>
              <Link
                to={`/baslangic?meslek=${p.id}`}
                className="card-lip flex h-full flex-col items-start gap-2 p-3 transition-colors hover:border-turkuaz-300 min-[460px]:flex-row min-[460px]:items-center min-[460px]:gap-3 sm:p-4"
              >
                <span className="w-12 shrink-0 sm:w-14">
                  <BrunoMascot outfit={p.id} still />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-[16px] font-bold leading-tight sm:text-lg">{p.nameTr}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-sis-700 sm:text-sm">{p.descTr}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- how it works (a real sequence, so numbered) ---------- */

const STEPS: { title: string; text: string }[] = [
  { title: 'Mesleğini seç', text: 'Bruno o mesleğin kıyafetini giyer; dersler o işin gerçek cümleleriyle gelir.' },
  { title: 'Günde 10 dakika ders yap', text: 'Cümle kur, dinle, eşleştir, söyle. Her hatada Bruno nedenini Türkçe anlatır.' },
  { title: 'Bruno ile senaryo oyna', text: 'Bruno hastan, müşterin ya da takım liderin olur. Konuşma bitince neyi daha doğal söyleyebileceğini gösterir.' },
];

function HowItWorks() {
  return (
    <section className="mx-auto max-w-[1160px] px-4 py-14 sm:px-8 lg:py-20" aria-labelledby="nasil">
      <h2 id="nasil" className="font-display text-[32px] font-extrabold leading-[1.05] sm:text-[44px]">
        Nasıl çalışır
      </h2>
      <ol className="mt-8 grid gap-6 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-4 md:flex-col">
            <span className="relative grid h-14 w-12 shrink-0 place-items-center font-display text-2xl font-extrabold text-ink" aria-hidden="true">
              <svg viewBox="0 0 80 92" className="absolute inset-0 h-14 w-12">
                <path d="M40 4 L76 25 L76 67 L40 88 L4 67 L4 25 Z" fill="#1CC8B4" stroke="#1CC8B4" strokeWidth="8" strokeLinejoin="round" />
              </svg>
              <span className="relative">{i + 1}</span>
            </span>
            <div>
              <h3 className="font-display text-xl font-bold">{s.title}</h3>
              <p className="mt-1 text-sis-700">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- scenario preview ---------- */

const CHAT: { who: 'bruno' | 'user'; en: string; tr?: string }[] = [
  { who: 'bruno', en: "Doctor, I've had a terrible headache for three days.", tr: 'Doktor, üç gündür berbat bir baş ağrım var.' },
  { who: 'user', en: 'On a scale of one to ten, how bad is the pain?' },
  { who: 'bruno', en: "I'd say a seven. It gets worse in the evening.", tr: 'Yedi diyebilirim. Akşamları kötüleşiyor.' },
  { who: 'user', en: 'Are you taking any medication?' },
];

function ScenarioPreview() {
  return (
    <section className="bg-ink py-14 text-white lg:py-20" aria-labelledby="senaryo">
      <div className="mx-auto grid max-w-[1160px] gap-10 px-4 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-center">
        <div>
          <h2 id="senaryo" className="max-w-[18ch] font-display text-[32px] font-extrabold leading-[1.05] sm:text-[44px]">
            Bruno senin hastan, müşterin ya da takım liderin olur
          </h2>
          <p className="mt-4 max-w-[48ch] text-lg text-sis-300">
            Senaryo boyunca Bruno rolünde kalır. Hedeflerini tamamladığında konuşmayı değerlendirir: neyi doğru yaptın, hangi cümle daha doğal olurdu.
          </p>
          <div className="mt-6 flex items-end gap-3">
            <div className="w-24">
              <BrunoMascot mood="talking" still />
            </div>
            <p className="mb-6 max-w-[30ch] text-sm text-sis-300">Örnek: Doktor senaryosunda Bruno, baş ağrısıyla gelen Mr. Smith rolünde.</p>
          </div>
        </div>
        <div className="rounded-[28px] bg-ink-deep p-4 sm:p-5">
          <ul className="flex flex-col gap-2.5" lang="en">
            {CHAT.map((m, i) => (
              <li
                key={i}
                className={cx(
                  'max-w-[85%] rounded-2xl px-4 py-2.5 text-[16px] leading-snug',
                  m.who === 'bruno' ? 'rounded-bl-md bg-white/10 text-white' : 'ml-auto rounded-br-md bg-turkuaz-500 font-semibold text-ink',
                )}
              >
                {m.en}
                {m.tr && (
                  <span lang="tr" className="mt-1 block text-sm text-sis-300">
                    {m.tr}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-2xl bg-white p-4 text-ink">
            <p className="font-display font-bold">Bruno'nun değerlendirmesi</p>
            <ul className="mt-2 grid gap-1.5 text-[15px]">
              <li className="flex items-center gap-2">
                <CheckIcon size={18} color="#0B8478" /> Ağrının şiddetini sordun
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon size={18} color="#0B8478" /> İlaç kullanımını sordun
              </li>
              <li className="flex items-center gap-2 text-sis-700">
                <span className="grid h-[18px] w-[18px] place-items-center rounded-full border-2 border-sis-300" aria-hidden="true" /> Süreyi sormadın
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCta({ hasProfile }: { hasProfile: boolean }) {
  return (
    <section className="mx-auto flex max-w-[1160px] flex-col items-center px-4 py-16 text-center sm:px-8 lg:py-24">
      <div className="w-32">
        <BrunoMascot mood="idle" outfit="none" />
      </div>
      <h2 className="mt-4 max-w-[20ch] font-display text-[32px] font-extrabold leading-[1.05] sm:text-[44px]">İlk dersin beş dakika sürer</h2>
      <p className="mt-3 max-w-[44ch] text-lg text-sis-700">Mesleğini seç, Bruno planını hazırlasın.</p>
      <LinkButton to={hasProfile ? '/ogren' : '/baslangic'} className="mt-6 min-w-[240px]">
        {hasProfile ? 'Öğrenmeye devam et' : 'Mesleğini seç'}
      </LinkButton>
    </section>
  );
}
