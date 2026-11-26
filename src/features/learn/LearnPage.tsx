import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { BookOpenTextIcon, LockIcon } from '@phosphor-icons/react';
import type { Course, Unit } from '../../content/types';
import { professionMeta } from '../../content/professions';
import { Button3D, LinkButton } from '../../components/Button3D';
import { HexNode } from '../../components/HexNode';
import { springs } from '../../design/motion';
import { playSfx } from '../../design/sfx';
import { useDelayedFlag } from '../../hooks/useNow';
import { cx } from '../../lib/cx';
import { buildPath, type PathNode } from '../../lib/path';
import { BrunoMascot } from '../../mascot/BrunoMascot';
import { useBrunoMood } from '../../mascot/useBrunoMood';
import { contentService } from '../../services/content/contentService';
import { useSession } from '../../stores/session';
import { GuideModal } from './GuideModal';
import { DailyGoalCard, RightRail } from './RightRail';

/** Sine-like zigzag of the honeycomb path (px from center). */
const OFFSETS = [0, 56, 76, 56, 0, -56, -76, -56];

type FillStage = 'fill' | 'pop';

export function LearnPage() {
  const profile = useSession((s) => s.profile)!;
  const snapshot = useSession((s) => s.snapshot);
  const location = useLocation();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [failed, setFailed] = useState(false);
  const [guide, setGuide] = useState<Unit | null>(null);
  const [openNode, setOpenNode] = useState<string | null>(null);
  // Captured once: clearing the router state below must not cancel the animation.
  const [justDone] = useState<string | null>(
    () => (location.state as { completedLessonId?: string } | null)?.completedLessonId ?? null,
  );
  const [fill, setFill] = useState<{ id: string; stage: FillStage } | null>(justDone ? { id: justDone, stage: 'fill' } : null);
  const bruno = useBrunoMood('idle');
  const showSkeleton = useDelayedFlag(300);

  const load = () => {
    setFailed(false);
    contentService.getCourse(profile.professionId).then(setCourse, () => setFailed(true));
  };
  useEffect(load, [profile.professionId]);

  // Honey fill on return from a finished lesson (spec §9.3, §11 "Path dönüşü").
  useEffect(() => {
    if (!justDone) return;
    navigate('.', { replace: true, state: null });
    const t1 = window.setTimeout(() => {
      setFill({ id: justDone, stage: 'pop' });
      playSfx('fill');
    }, 1050);
    const t2 = window.setTimeout(() => {
      setFill(null);
      bruno.play('happy');
    }, 1550);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [justDone]); // eslint-disable-line react-hooks/exhaustive-deps

  const progress = snapshot?.byProfession[profile.professionId];
  const path = useMemo(() => {
    if (!course) return null;
    const lessons = progress?.completedLessons ?? [];
    const visibleLessons = fill?.stage === 'fill' ? lessons.filter((l) => l !== fill.id) : lessons;
    return buildPath(course, visibleLessons, progress?.completedScenarios ?? []);
  }, [course, progress, fill]);

  const meta = professionMeta(profile.professionId);
  const firstUnit = course?.units.find((u) => !u.comingSoon) ?? null;

  const startNode = (node: PathNode) => {
    if (node.kind === 'scenario') navigate(`/bruno/senaryo/${node.id}`);
    else navigate(`/ders/${node.id}`);
  };

  return (
    <div className="mx-auto flex max-w-[1060px] justify-center gap-10 px-4 pt-4 sm:px-6 lg:pt-2">
      <div className="w-full max-w-[560px]">
        <h1 className="sr-only">{meta.nameTr} İngilizcesi: öğrenme yolu</h1>
        <div className="mb-5 xl:hidden">
          <DailyGoalCard />
        </div>

        {failed && (
          <div className="card-lip p-6 text-center">
            <p className="font-display text-lg font-bold">Dersler yüklenemedi.</p>
            <p className="mt-1 text-sis-700">Bağlantını kontrol et ve tekrar dene.</p>
            <Button3D className="mt-4" onClick={load}>
              Tekrar dene
            </Button3D>
          </div>
        )}

        {!course && !failed && showSkeleton && <PathSkeleton />}

        {course && path && (
          <LayoutGroup>
            {path.units.map(({ unit, nodes }) => (
              <section key={unit.id} className="mb-10" aria-labelledby={`${unit.id}-title`}>
                <UnitHeader unit={unit} onGuide={() => setGuide(unit)} />
                {unit.comingSoon ? null : (
                  <ol className="relative mt-8 flex flex-col items-center gap-3">
                    {nodes.map((node, i) => (
                      <PathRow
                        key={node.id}
                        node={node}
                        offset={OFFSETS[i % OFFSETS.length]}
                        open={openNode === node.id}
                        onToggle={() => setOpenNode((o) => (o === node.id ? null : node.id))}
                        onStart={() => startNode(node)}
                        filling={fill?.id === node.id && fill.stage === 'fill'}
                        popping={fill?.id === node.id && fill.stage === 'pop'}
                        brunoHere={node.state === 'current'}
                        bruno={bruno}
                        outfit={profile.professionId}
                      />
                    ))}
                  </ol>
                )}
              </section>
            ))}
            {!path.current && firstUnit && (
              <div className="card-lip mb-10 flex flex-col items-center p-6 text-center">
                <div className="w-28">
                  <BrunoMascot mood="proud" outfit={profile.professionId} />
                </div>
                <p className="mt-2 font-display text-xl font-extrabold">Bu yoldaki her şeyi bitirdin</p>
                <p className="mt-1 text-sis-700">Yeni üniteler yakında. Bu arada Bruno ile serbest konuşabilir ya da dersleri tekrar edebilirsin.</p>
                <LinkButton to="/bruno" className="mt-4">
                  Bruno ile konuş
                </LinkButton>
              </div>
            )}
          </LayoutGroup>
        )}
      </div>
      <RightRail course={course} />
      <GuideModal unit={guide} open={guide !== null} onClose={() => setGuide(null)} />
    </div>
  );
}

function UnitHeader({ unit, onGuide }: { unit: Unit; onGuide: () => void }) {
  if (unit.comingSoon) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-[20px] border-2 border-sis-200 bg-sis-50 p-4">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold text-sis-500">Ünite {unit.index}</p>
          <h2 id={`${unit.id}-title`} className="truncate font-display text-xl font-extrabold text-sis-700">
            {unit.titleTr}
          </h2>
          <p className="text-sm text-sis-500">Bu ünitenin dersleri yakında gelecek.</p>
        </div>
        <LockIcon size={28} weight="fill" className="shrink-0 text-sis-300" />
      </div>
    );
  }
  return (
    <div className="flex items-center justify-between gap-3 rounded-[20px] bg-turkuaz-500 p-4 shadow-[0_4px_0_var(--color-turkuaz-600)]">
      <div className="min-w-0">
        <p className="font-display text-sm font-bold text-turkuaz-900">Ünite {unit.index}</p>
        <h2 id={`${unit.id}-title`} className="font-display text-[22px] font-extrabold leading-tight text-ink">
          {unit.titleTr}
        </h2>
        <p lang="en" className="text-sm font-semibold text-turkuaz-900">
          {unit.titleEn}
        </p>
      </div>
      <button
        type="button"
        onClick={onGuide}
        className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border-2 border-turkuaz-600 bg-turkuaz-500 px-3 font-display text-[15px] font-bold text-ink shadow-[0_2px_0_var(--color-turkuaz-600)] transition-transform active:translate-y-0.5 active:shadow-none"
      >
        <BookOpenTextIcon size={20} weight="bold" />
        Rehber
      </button>
    </div>
  );
}

function PathRow({
  node,
  offset,
  open,
  onToggle,
  onStart,
  filling,
  popping,
  brunoHere,
  bruno,
  outfit,
}: {
  node: PathNode;
  offset: number;
  open: boolean;
  onToggle: () => void;
  onStart: () => void;
  filling: boolean;
  popping: boolean;
  brunoHere: boolean;
  bruno: { mood: import('../../mascot/moods').BrunoMood; nonce: number };
  outfit: import('../../content/types').OutfitId;
}) {
  const rowRef = useRef<HTMLLIElement>(null);
  const state = filling ? 'current' : node.state;
  const big = node.kind === 'scenario';
  const label =
    node.kind === 'scenario'
      ? `Bruno ile senaryo, ${state === 'locked' ? 'kilitli' : state === 'done' ? 'tamamlandı' : 'sıradaki'}`
      : `Ders ${node.lessonIndex}: ${node.titleTr}, ${state === 'locked' ? 'kilitli' : state === 'done' ? 'tamamlandı' : 'sıradaki'}`;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rowRef.current?.contains(e.target as Node)) onToggle();
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open, onToggle]);

  useEffect(() => {
    if (brunoHere && !filling) rowRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [brunoHere, filling]);

  return (
    <li ref={rowRef} className="relative flex w-full flex-col items-center">
      <div className="relative" style={{ transform: `translateX(${offset}px)` }}>
        {state === 'current' && !filling && (
          <motion.span
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: [0, -5, 0] }}
            transition={{ y: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 0.2 } }}
            className="bubble pointer-events-none absolute -top-11 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap !px-3 !py-1.5 font-display text-[15px] font-extrabold text-turkuaz-700"
            data-tail="down"
          >
            {node.kind === 'scenario' ? 'Senaryo' : 'Başla'}
          </motion.span>
        )}
        <button
          type="button"
          className="hex-btn block rounded-[22px]"
          aria-label={label}
          aria-expanded={open}
          onClick={() => {
            playSfx('tap');
            onToggle();
          }}
        >
          <HexNode state={state} kind={node.kind} filling={filling} pop={popping} size={big ? 96 : 80} />
        </button>
        {brunoHere && (
          <motion.div
            layoutId="path-bruno"
            transition={springs.soft}
            className={cx('pointer-events-none absolute top-1/2 w-[92px] -translate-y-1/2', offset > 0 ? 'right-full mr-3' : 'left-full ml-3')}
          >
            <BrunoMascot mood={bruno.mood} nonce={bruno.nonce} outfit={outfit} />
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={springs.snappy}
            className={cx(
              'z-20 mt-3 w-full max-w-[320px] rounded-[20px] p-4',
              state === 'locked' ? 'border-2 border-sis-200 bg-sis-50' : state === 'done' ? 'bg-bal-500' : 'bg-turkuaz-500',
            )}
            role="dialog"
            aria-label={node.titleTr}
          >
            <p className={cx('font-display text-lg font-extrabold', state === 'locked' ? 'text-sis-700' : 'text-ink')}>{node.titleTr}</p>
            <p className={cx('text-sm font-semibold', state === 'locked' ? 'text-sis-500' : 'text-ink/80')}>
              {node.kind === 'scenario'
                ? 'Yapay zekâ ile gerçek bir iş durumu'
                : `Ders ${node.lessonIndex}/${node.lessonCount}`}
            </p>
            {state === 'locked' ? (
              <p className="mt-3 text-sm text-sis-700">
                {node.kind === 'scenario' ? 'Senaryo için önce bu ünitenin derslerini bitir.' : 'Bu dersi açmak için önceki dersleri bitir.'}
              </p>
            ) : (
              <button
                type="button"
                onClick={onStart}
                className="btn3d mt-3 w-full"
                data-variant="secondary"
                autoFocus
              >
                {state === 'done' ? 'Tekrar et' : node.kind === 'scenario' ? 'Senaryoyu başlat' : `Derse başla, +${node.xp} XP`}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function PathSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="h-[92px] rounded-[20px] bg-sis-100" />
      <div className="mt-10 flex flex-col items-center gap-6">
        {[0, 56, 76, 56].map((x) => (
          <div key={x} className="h-[88px] w-20 rounded-[24px] bg-sis-100" style={{ transform: `translateX(${x}px)` }} />
        ))}
      </div>
    </div>
  );
}
