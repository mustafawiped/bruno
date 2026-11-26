import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeftIcon } from '@phosphor-icons/react';
import { isProfessionId, PROFESSIONS, professionMeta } from '../../content/professions';
import type { Cefr, Course, GoalId, ProfessionId } from '../../content/types';
import { Button3D } from '../../components/Button3D';
import { ProgressBar } from '../../components/ProgressBar';
import { springs } from '../../design/motion';
import { playSfx } from '../../design/sfx';
import { cx } from '../../lib/cx';
import { nextLessonId } from '../../lib/path';
import { BrunoMascot } from '../../mascot/BrunoMascot';
import { useBrunoMood } from '../../mascot/useBrunoMood';
import { contentService } from '../../services/content/contentService';
import type { DailyGoalXp } from '../../services/profile/profileService';
import { useSession } from '../../stores/session';

const LEVELS: { id: Cefr; title: string; text: string; range: string }[] = [
  { id: 'A1', title: 'Yeni başlıyorum', text: 'Temel kelimeleri biliyorum, iş cümlelerinde zorlanıyorum.', range: 'A1–A2' },
  { id: 'A2', title: 'Basit cümleler kurabiliyorum', text: 'Kısa mesajları anlıyorum, konuşurken takılıyorum.', range: 'A2–B1' },
  { id: 'B1', title: 'Toplantıları takip edebiliyorum', text: 'Anlıyorum ama kendimi doğal ifade etmekte zorlanıyorum.', range: 'B1–B2' },
  { id: 'B2', title: 'Akıcıyım', text: 'Mesleki terimlerde ve doğal kalıplarda gelişmek istiyorum.', range: 'B2+' },
];

const GOALS: { id: GoalId; title: string }[] = [
  { id: 'interview', title: 'İş görüşmesi' },
  { id: 'daily', title: 'Günlük işim' },
  { id: 'abroad', title: 'Yurt dışında çalışmak' },
  { id: 'promotion', title: 'Terfi' },
  { id: 'presentation', title: 'Sunum ve konferans' },
  { id: 'clients', title: 'Yabancı müşteri veya hasta' },
];

const DAILY: { xp: DailyGoalXp; minutes: number; title: string }[] = [
  { xp: 10, minutes: 5, title: 'Rahat' },
  { xp: 20, minutes: 10, title: 'Düzenli' },
  { xp: 30, minutes: 15, title: 'Ciddi' },
  { xp: 50, minutes: 20, title: 'Yoğun' },
];

const STEPS = ['welcome', 'profession', 'level', 'goals', 'daily', 'name', 'plan'] as const;
type Step = (typeof STEPS)[number];

export function OnboardingPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const completeOnboarding = useSession((s) => s.completeOnboarding);
  const existing = useSession((s) => s.profile);
  const preset = params.get('meslek');

  const [step, setStep] = useState<Step>('welcome');
  const [dir, setDir] = useState(1);
  const [profession, setProfession] = useState<ProfessionId | null>(isProfessionId(preset) ? preset : null);
  const [level, setLevel] = useState<Cefr | null>(null);
  const [goals, setGoals] = useState<GoalId[]>([]);
  const [daily, setDaily] = useState<DailyGoalXp>(20);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [course, setCourse] = useState<Course | null>(null);
  const [saving, setSaving] = useState(false);
  const bruno = useBrunoMood('idle');
  const nameInput = useRef<HTMLInputElement>(null);

  const index = STEPS.indexOf(step);
  const meta = profession ? professionMeta(profession) : null;

  useEffect(() => {
    const t = window.setTimeout(() => bruno.play('wave'), 350);
    return () => window.clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!profession) return;
    let alive = true;
    contentService.getCourse(profession).then((c) => alive && setCourse(c), () => alive && setCourse(null));
    return () => {
      alive = false;
    };
  }, [profession]);

  useEffect(() => {
    if (step === 'name') window.setTimeout(() => nameInput.current?.focus(), 350);
    if (step === 'plan') bruno.play('proud');
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (to: Step) => {
    setDir(STEPS.indexOf(to) > index ? 1 : -1);
    setError('');
    setStep(to);
  };

  const missing: Partial<Record<Step, string>> = {
    profession: profession ? '' : 'Önce bir meslek seç.',
    level: level ? '' : 'Önce seviyeni seç.',
    goals: goals.length ? '' : 'En az bir hedef seç.',
    name: name.trim() ? (name.trim().length > 40 ? 'İsim en fazla 40 karakter olabilir.' : '') : 'Bir isim yaz; Bruno seni böyle çağıracak.',
  };

  const next = async () => {
    const problem = missing[step];
    if (problem) {
      setError(problem);
      playSfx('bad');
      return;
    }
    if (step === 'plan') return finish();
    playSfx('tap');
    go(STEPS[index + 1]);
  };

  const finish = async () => {
    if (!profession || !level || saving) return;
    setSaving(true);
    await completeOnboarding({ name: name.trim(), professionId: profession, level, goals, dailyGoalXp: daily });
    const first = course ? nextLessonId(course, []) : null;
    navigate(first ? `/ders/${first}` : '/ogren', { replace: true });
  };

  const firstUnit = course?.units.find((u) => !u.comingSoon);
  const minutes = DAILY.find((d) => d.xp === daily)?.minutes ?? 10;

  const say: Record<Step, ReactNode> = {
    welcome: 'Selam, ben Bruno. 40 meslekte çalıştım, hepsinin İngilizcesini sahada öğrendim. Sıra sende.',
    profession: meta ? (
      <>
        <span lang="en" className="block font-semibold">
          {meta.sampleLine.en}
        </span>
        <span className="mt-1 block text-[15px] text-sis-700">{meta.sampleLine.tr}</span>
      </>
    ) : (
      'Mesleğini seç, kıyafetimi ona göre değiştireyim.'
    ),
    level: 'Dürüst ol; ben de bir zamanlar "I\'m agree" diyordum.',
    goals: 'Birden fazla seçebilirsin. Derslerini buna göre ayarlarım.',
    daily: 'Az ama her gün, çoktan ama ara sıradan iyidir.',
    name: 'Seni adınla çağırmak isterim.',
    plan: meta
      ? `Plan hazır: ${meta.nameTr} İngilizcesi, günde ${minutes} dakika.${firstUnit ? ` İlk durak: ${firstUnit.titleTr}.` : ''}`
      : 'Plan hazır.',
  };

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      {existing && step === 'welcome' && (
        <p className="bg-bal-50 px-4 py-2 text-center text-sm text-bal-900">Zaten bir profilin var. Devam edersen yeni bir profil oluşturursun.</p>
      )}
      <header className="mx-auto flex w-full max-w-[720px] items-center gap-3 px-3 pt-3 sm:px-6 sm:pt-6">
        <button
          type="button"
          onClick={() => (index === 0 ? navigate('/') : go(STEPS[index - 1]))}
          aria-label="Geri"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sis-500 transition-colors hover:bg-sis-50"
        >
          <ArrowLeftIcon size={24} weight="bold" />
        </button>
        <ProgressBar value={index / (STEPS.length - 1)} label="Başlangıç adımları" className="flex-1" />
      </header>

      <main className="mx-auto w-full max-w-[720px] flex-1 overflow-x-hidden px-4 pb-36 pt-6 sm:px-6">
        <div className="flex items-end gap-3">
          <div className={cx('shrink-0 transition-[width] duration-500', step === 'welcome' || step === 'plan' ? 'w-36 sm:w-44' : 'w-24 sm:w-28')}>
            <BrunoMascot mood={bruno.mood} nonce={bruno.nonce} outfit={profession ?? 'none'} trackPointer />
          </div>
          <div className="bubble mb-[12%] min-w-0 flex-1" data-tail="left" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${step}-${profession}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="text-[18px] font-semibold leading-snug"
              >
                {say[step]}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.section
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: 56 * dir }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -56 * dir }}
            transition={springs.soft}
            className="mt-8"
          >
            {step === 'welcome' && <WelcomeStep />}
            {step === 'profession' && (
              <ProfessionStep
                value={profession}
                onChange={(id) => {
                  setProfession(id);
                  setError('');
                  bruno.play('proud');
                }}
              />
            )}
            {step === 'level' && (
              <Options
                title="İngilizcen ne durumda?"
                items={LEVELS.map((l) => ({ id: l.id, title: l.title, text: l.text, badge: l.range }))}
                selected={level ? [level] : []}
                onToggle={(id) => {
                  setLevel(id as Cefr);
                  setError('');
                }}
              />
            )}
            {step === 'goals' && (
              <Options
                title="Ne için öğreniyorsun?"
                multi
                items={GOALS.map((g) => ({ id: g.id, title: g.title }))}
                selected={goals}
                onToggle={(id) => {
                  setGoals((gs) => (gs.includes(id as GoalId) ? gs.filter((g) => g !== id) : [...gs, id as GoalId]));
                  setError('');
                }}
              />
            )}
            {step === 'daily' && (
              <Options
                title="Günlük hedefin"
                items={DAILY.map((d) => ({ id: String(d.xp), title: `${d.minutes} dakika, ${d.title}`, badge: `${d.xp} XP` }))}
                selected={[String(daily)]}
                onToggle={(id) => setDaily(Number(id) as DailyGoalXp)}
              />
            )}
            {step === 'name' && (
              <div>
                <h1 className="font-display text-[26px] font-extrabold">Sana nasıl seslenelim?</h1>
                <label htmlFor="name" className="sr-only">
                  Adın
                </label>
                <input
                  id="name"
                  ref={nameInput}
                  value={name}
                  maxLength={60}
                  autoComplete="given-name"
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && void next()}
                  placeholder="Ayşe"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'name-error' : undefined}
                  className={cx(
                    'mt-5 h-14 w-full rounded-2xl border-2 bg-white px-4 text-xl font-semibold shadow-[0_2px_0_var(--color-sis-200)] outline-none transition-colors placeholder:text-sis-300 focus:border-turkuaz-500',
                    error ? 'border-mercan-500' : 'border-sis-200',
                  )}
                />
              </div>
            )}
            {step === 'plan' && meta && <PlanStep professionName={meta.nameTr} minutes={minutes} unitTitle={firstUnit?.titleTr} goals={goals} level={level} />}
            {error && (
              <p id="name-error" role="alert" className="mt-3 font-semibold text-mercan-700">
                {error}
              </p>
            )}
          </motion.section>
        </AnimatePresence>
      </main>

      <footer className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t-2 border-sis-100 bg-white">
        <div className="mx-auto flex w-full max-w-[720px] px-4 pt-4 sm:justify-end sm:px-6">
          <Button3D
            block
            className="sm:w-auto sm:min-w-[220px]"
            idle={Boolean(missing[step])}
            disabled={saving}
            onClick={() => void next()}
            variant={step === 'plan' ? 'reward' : 'primary'}
          >
            {step === 'welcome' ? 'Başlayalım' : step === 'plan' ? (saving ? 'Hazırlanıyor…' : 'İlk derse başla') : 'Devam et'}
          </Button3D>
        </div>
      </footer>
    </div>
  );
}

function WelcomeStep() {
  return (
    <div>
      <h1 className="font-display text-[30px] font-extrabold leading-tight sm:text-[36px]">Mesleğine özel İngilizce, günde birkaç dakika</h1>
      <p className="mt-3 max-w-[48ch] text-lg text-sis-700">Birkaç soru soracağım, sonra ilk dersin seni bekliyor olacak. Toplam bir dakika sürer.</p>
    </div>
  );
}

function ProfessionStep({ value, onChange }: { value: ProfessionId | null; onChange: (id: ProfessionId) => void }) {
  return (
    <div>
      <h1 className="font-display text-[26px] font-extrabold">Hangi işi yapıyorsun?</h1>
      <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {PROFESSIONS.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                onChange(p.id);
              }}
              aria-pressed={value === p.id}
              className="choice3d h-full !flex-col !items-start !gap-1 !p-3"
            >
              <span className="flex w-full flex-col items-start gap-1 min-[400px]:flex-row min-[400px]:items-center min-[400px]:gap-2">
                <span className="w-10 shrink-0">
                  <BrunoMascot outfit={p.id} still />
                </span>
                <span className="font-display text-[16px] font-bold leading-tight">{p.nameTr}</span>
              </span>
              <span className="text-[13px] font-medium leading-snug text-sis-700">{p.descTr}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Options({
  title,
  items,
  selected,
  onToggle,
  multi = false,
}: {
  title: string;
  items: { id: string; title: string; text?: string; badge?: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  multi?: boolean;
}) {
  const choose = useMemo(
    () => (id: string) => {
      playSfx('pop');
      onToggle(id);
    },
    [onToggle],
  );
  return (
    <div>
      <h1 className="font-display text-[26px] font-extrabold">{title}</h1>
      <div className="mt-5 grid gap-2.5" role={multi ? 'group' : 'radiogroup'} aria-label={title}>
        {items.map((item) => {
          const on = selected.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              role={multi ? 'checkbox' : 'radio'}
              aria-checked={on}
              aria-pressed={undefined}
              onClick={() => choose(item.id)}
              className="choice3d justify-between"
              data-state={on ? 'selected' : undefined}
            >
              <span>
                <span className="block font-display text-[17px] font-bold">{item.title}</span>
                {item.text && <span className="mt-0.5 block text-[15px] font-medium text-sis-700">{item.text}</span>}
              </span>
              {item.badge && (
                <span className="shrink-0 rounded-full bg-sis-100 px-2.5 py-1 font-display text-sm font-bold text-sis-700">{item.badge}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PlanStep({
  professionName,
  minutes,
  unitTitle,
  goals,
  level,
}: {
  professionName: string;
  minutes: number;
  unitTitle?: string;
  goals: GoalId[];
  level: Cefr | null;
}) {
  const rows = [
    ['Meslek', `${professionName} İngilizcesi`],
    ['Seviye', LEVELS.find((l) => l.id === level)?.title ?? ''],
    ['Hedef', goals.map((g) => GOALS.find((x) => x.id === g)?.title).join(', ')],
    ['Günlük süre', `${minutes} dakika`],
    ['İlk durak', unitTitle ?? 'Hazırlanıyor'],
  ];
  return (
    <div>
      <h1 className="font-display text-[26px] font-extrabold">Planın</h1>
      <dl className="card-lip mt-5 divide-y-2 divide-sis-100">
        {rows.map(([k, v], i) => (
          <motion.div
            key={k}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...springs.bouncy, delay: 0.1 + i * 0.08 }}
            className="flex items-baseline justify-between gap-4 px-4 py-3"
          >
            <dt className="text-sis-700">{k}</dt>
            <dd className="text-right font-display font-bold">{v}</dd>
          </motion.div>
        ))}
      </dl>
    </div>
  );
}
