# Bruno Frontend (Faz 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Phase 1 Bruno web frontend end to end (landing, onboarding, path, lesson player with 8 exercise types, Bruno hub with scenario/free chat/email workshop, league, profile), mobile-first, on mock services.

**Architecture:** Vite React SPA. Screens read a Zustand session store that caches data from async services; Phase 1 services are mocks persisting to localStorage. Game rules are pure functions in `src/lib`; content is typed data in `src/content`, lazy-loaded per profession. Bruno is a parts-based SVG driven by `mood`/`outfit` props with CSS keyframes ported from the brand board; UI motion uses Motion springs.

**Tech Stack:** Node 24 / npm 11, Vite 8.4, React 19.3, TypeScript strict, React Router 8.5, Motion 14, Tailwind CSS 4.3, Zustand 5.1, canvas-confetti 1.9, @phosphor-icons/react 2.1, Fontsource variable fonts 5.3, Vitest 5.1.

**Spec:** `docs/superpowers/specs/2026-11-26-bruno-frontend-design.md` (visual reference: `docs/design/brand-board.html`).

## Global Constraints

- UI copy Turkish, sentence case, no all-caps, no emoji, at most one exclamation mark per message. Learning content English, wrapped with `lang="en"`.
- Colours only from spec §7.1. Text on Turkuaz and Bal is Mürekkep `#0E2F35`; never white text on Turkuaz. Muted text not lighter than `#5A7471`.
- Fonts: Bricolage Grotesque (display, buttons, labels), Atkinson Hyperlegible Next (content, body, inputs), Atkinson Hyperlegible Mono (code content only). Self-hosted, latin + latin-ext only.
- Depth via flat lips: button 4px, path node 6px, chip/card 2px. No gradients. One shadow only, for popovers/modals.
- Springs: snappy {stiffness 600, damping 32}, bouncy {380, 14}, soft {160, 22}, layout {500, 40}. Animate only transform/opacity. `prefers-reduced-motion` → opacity-only.
- Layout 320–1440px. `< lg` (1024px): top stat bar + bottom tab bar. `≥ lg`: left sidebar. `≥ xl` (1280px): right rail on the learn page. Tap targets ≥ 44px.
- No real network calls. Gemini is Phase 2; everything AI goes through `BrunoBrain`.
- localStorage keys prefixed `bruno:v1:`. Unreadable data falls back to defaults without crashing.
- Microphone off by default; consent copy from spec §9.4.
- No git commits (not requested by the user).

## Review Focus

1. Answer variants: mixed case, trailing punctuation, curly apostrophes (’), double spaces, contractions (I'm / I am) must be correct; a one-letter typo must be "almost"; wrong word order must be incorrect. → Task 3 tests.
2. Corrupted or missing storage (invalid JSON, missing fields, storage throwing) → app starts with defaults. → Task 4 tests.
3. Streak at day boundaries: same day twice, next day, 2+ day gap with and without freezes. → Task 3 tests.
4. Browsers without `SpeechRecognition` or without English TTS voices → `speak` exercises are dropped from the queue; `listen` shows a "show sentence" fallback. → Task 7 test on `buildQueue`.
5. Invalid lesson URL and double-pressing Check/Continue → redirect to `/ogren`; a second press during an in-flight check is ignored. → Task 7 test on the engine reducer.

---

### Task 1: Scaffold, tooling, design tokens

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `.gitignore`, `.prettierrc`, `public/favicon.svg`
- Create: `src/main.tsx`, `src/design/tokens.css`, `src/design/global.css`, `src/design/motion.ts`, `src/design/sfx.ts`
- Modify: `.claude/launch.json` (replace brand-board server with `npm run dev` on port 5173)

**Interfaces:**
- Produces: Tailwind theme tokens `--color-turkuaz-{50..900}`, `--color-bal-*`, `--color-mercan-*`, `--color-sis-*`, `--color-ink`; font utilities `font-display`, `font-text`, `font-mono`; `springs` object `{ snappy, bouncy, soft, layout }` and `durations`; `sfx.play(name: 'ok' | 'bad' | 'pop' | 'win' | 'fill')` respecting a `setEnabled(boolean)` flag.

- [ ] Step 1: Write config files; scripts `dev`, `build` (`tsc -b && vite build`), `preview`, `test` (`vitest run`), `typecheck` (`tsc -b`).
- [ ] Step 2: `npm install` the stack above.
- [ ] Step 3: Tokens from spec §7.1–7.4 into `tokens.css` (`@theme`). `global.css` imports the three Fontsource packages, sets `html{lang tr}` base, focus ring `3px turkuaz-300, offset 2px`, reduced-motion rule.
- [ ] Step 4: Run `npm run build` → exits 0.

### Task 2: Content types

**Files:** Create `src/content/types.ts`, `src/content/professions.ts` (12 profession metas, no units)

**Interfaces:**
- Produces: `ProfessionId`, `OutfitId = ProfessionId | 'none'`, `Cefr`, `GoalId`, `Phrase`, `ContextCardData { kind: 'code'|'ticket'|'chart'|'chat'|'email'; title; meta?; lines: string[] }` (blank marked `___`), `Exercise` union (`intro | choice | build | match | fill | listen | respond | speak`), `Lesson`, `Unit`, `ProfessionMeta`, `Course { professionId; units: Unit[] }`, `Scenario`, `ScenarioGoal`, `ErrorRule`, `ChatIntent`, `EmailSample`.
- `PROFESSIONS: ProfessionMeta[]` in spec §6.5 order, ids `developer, it, doctor, nurse, engineer, lawyer, aviation, hospitality, chef, sales, trade, finance`.

- [ ] Step 1: Write the types exactly as consumed by Tasks 3–9 (see Interfaces of those tasks).
- [ ] Step 2: `npm run typecheck` → 0 errors.

### Task 3: Game rules in `src/lib` (TDD)

**Files:** Create `src/lib/{answerCheck,career,dates,streak,hearts,rewards,league,random}.ts`; tests in `src/lib/*.test.ts`

**Interfaces (Produces):**
- `normalizeAnswer(s: string): string` (lowercase, ’→', strip `. , ! ? ; : "`, collapse spaces, expand contractions)
- `checkAnswer(input: string, accepted: string[]): { verdict: 'correct'|'almost'|'incorrect'; closest: string }` — almost = Levenshtein distance 1 on normalized text
- `matchKeywordGroups(text: string, groups: string[][]): { ok: boolean; missing: number[] }`
- `CAREER_LEVELS` (Stajyer 0, Junior 300, Mid 1000, Senior 3000, Lead 7000, Uzman 15000); `careerLevel(xp)` → `{ index, titleTr, minXp, nextMinXp: number|null, progress }`; `careerTitle(xp, nameTr)`
- `dayKey(d: Date)` local `YYYY-MM-DD`; `daysBetween(a, b)`; `weekKey(d)` ISO `YYYY-Www`; `msUntilWeekEnd(d)`; `hoursLeftToday(d)`
- `applyActivity(s: StreakState, today: string)` → `{ state, increased, usedFreezes }`; `streakStatus(s, now)` → `'done-today'|'pending'|'at-risk'|'broken'|'none'`; `visibleStreak(s, today)`
- `MAX_HEARTS=5`, `REFILL_MS=4h`, `REFILL_COST=50`; `currentHearts(s, now)`, `loseHeart(s, now)`, `msToNextHeart(s, now)`
- `lessonXp(base, { mistakes, maxCombo })` = base + 5 if 0 mistakes + 5 if maxCombo ≥ 5; `lessonHoney({ mistakes })` = 5 (+5 if 0); `scenarioXp(score 1–5, hints)` clamp 15–40
- `LEAGUE_TIERS = ['Çiçek','Kestane','Çam','Karakovan','Anzer']`, `PROMOTE=7`, `DEMOTE=5`, `GROUP_SIZE=30`; `mockRivals(seed, now)`; `rankBoard(rivals, you)` → rows with `rank` and `zone: 'up'|'stay'|'down'`
- `hashString`, `mulberry32`, `shuffle(arr, rand)`

- [ ] Step 1: Tests (must fail first):
  - `checkAnswer("I’m blocked  today", ["I am blocked today."]).verdict === 'correct'`
  - `checkAnswer("i have a blocker today!!", ["I have a blocker today."]).verdict === 'correct'`
  - `checkAnswer("I have a blockr today", ["I have a blocker today."]).verdict === 'almost'`
  - `checkAnswer("Today a blocker I have", ["I have a blocker today."]).verdict === 'incorrect'`
  - `matchKeywordGroups("How long have you had this headache?", [["how long","since when"],["headache","pain"]]).ok === true`
  - `careerLevel(299).titleTr === 'Stajyer'`, `careerLevel(300).titleTr === 'Junior'`, `careerLevel(15000).nextMinXp === null`, `careerTitle(1200, 'Yazılımcı') === 'Mid Yazılımcı'`
  - streak: same day → count unchanged, `increased false`; next day → +1; gap 3 days with 2 freezes → +1 and freezes 0; gap 3 days with 1 freeze → count 1; null → 1
  - hearts: `currentHearts({hearts:3, updatedAt:0}, 4h+1ms).hearts === 4`; never above 5
  - `rankBoard`: you with highest XP → rank 1, zone `up`; rank 26–30 → `down`
- [ ] Step 2: `npx vitest run src/lib` → FAIL. Step 3: implement. Step 4: → PASS.

### Task 4: Storage, services, session store

**Files:** Create `src/services/storage.ts`, `src/services/content/contentService.ts`, `src/services/progress/{progressService,badges}.ts`, `src/services/league/leagueService.ts`, `src/services/profile/profileService.ts`, `src/stores/session.ts`; tests `src/services/**/*.test.ts`

**Interfaces (Produces):**
- `readJSON<T>(key, fallback, isValid?)`, `writeJSON(key, value)`, `removeKeys(prefix)` — never throw
- `Profile { name; professionId; level: Cefr; goals: GoalId[]; dailyGoalXp: 10|20|30|50; createdAt; brunoId }`, `Settings { sound: boolean; micConsent: 'unknown'|'granted'|'denied' }`
- `ProgressSnapshot { stats: AccountStats; byProfession: Partial<Record<ProfessionId, ProfessionProgress>> }`, `ProfessionProgress { completedLessons: string[]; xp: number; completedScenarios: string[] }`
- `progressService.submitLesson(sub: LessonSubmission, now?) → Promise<RewardResult>` with `{ xpGained, honeyGained, streakBefore, streakAfter, streakIncreased, firstToday, levelBefore, levelAfter, newBadges, dailyXp, snapshot }`; also `getSnapshot`, `submitScenario`, `loseHeart`, `refillHearts`, `buyFreeze`, `reset`
- `contentService.getCourse(id) → Promise<Course>` (dynamic import), `findLesson(lessonId) → Promise<LessonRef|null>`, `getScenario(id)`, `nextLesson(course, completed)`; lesson ids are globally unique and prefixed with the profession id
- `leagueService.getBoard(profile, snapshot, now)`
- `useSession` store: `status, profile, settings, snapshot, init(), completeOnboarding(), submitLesson(), submitScenario(), loseHeart(), refillHearts(), setSettings(), switchProfession(), resetAll()`

- [ ] Step 1: Tests: invalid JSON in `bruno:v1:progress` → `getSnapshot()` returns defaults (hearts 5, streak 0); `localStorage.setItem` throwing → `submitLesson` still resolves; first lesson of the day → `firstToday true`, `streakAfter 1`; second lesson same day → `firstToday false`; profession XP feeds `levelAfter`.
- [ ] Step 2–4: fail → implement → pass.

### Task 5: Bruno mascot

**Files:** Create `src/mascot/{BrunoMascot.tsx, bruno.css, outfits.tsx, moods.ts, useBrunoMood.ts, BrunoMark.tsx}`

**Interfaces (Produces):**
- `type BrunoMood = 'idle'|'wave'|'listening'|'thinking'|'talking'|'happy'|'surprised'|'oops'|'celebrate'|'proud'|'sleepy'`
- `<BrunoMascot mood outfit size? trackPointer? still? nonce? className? />` (SVG `aria-hidden`; idle animations pause off-screen via IntersectionObserver and when `still`)
- `useBrunoMood(initial)` → `{ mood, nonce, play(m, { hold? }) }`, one-shot durations wave 1900, happy 950, surprised 850, oops 1350, proud 1800 ms
- `<BrunoMark size />` logo head
- Geometry and moods ported from the brand board; outfits for all 12 professions per spec §6.5, swapped with an exit/enter scale animation and a puff ring.

- [ ] Step 1: Port; verify all 12 outfits × 11 moods on `/tasarim` in the browser (Task 10 route) with screenshots.

### Task 6: MockBrain (TDD)

**Files:** Create `src/services/ai/{types.ts, mockBrain.ts, stream.ts}`; test `src/services/ai/mockBrain.test.ts`

**Interfaces (Produces):** `BrunoBrain` exactly as spec §13 (`evaluate`, `reviewEmail`, `roleplayTurn`, `chat`, `debrief`, `hint`) plus `StreamEvent`; `brain` singleton. Mock uses `ErrorRule[]`, `ChatIntent[]`, `Scenario` data from content.

- [ ] Step 1: Tests: `reviewEmail("I'm agree with your informations.")` changes include `I agree` and `information`, mood `oops`; `evaluate` of a respond exercise with all keyword groups → verdict `correct`, mood `happy`; `roleplayTurn` on the doctor scenario with "How long have you had this headache?" yields a `goal` event `done: true` and ends with `done`; aborting the signal stops the stream; `chat("hello")` returns a non-empty Turkish reply; unknown chat input returns the honest fallback with suggestions.
- [ ] Step 2–4: fail → implement → pass.

### Task 7: Lesson player

**Files:** Create `src/features/lesson/{LessonPage.tsx, engine.ts, engine.test.ts, LessonTopBar.tsx, LessonFooter.tsx, FeedbackSheet.tsx, ExitDialog.tsx, OutOfHearts.tsx, LessonComplete.tsx, StreakScreen.tsx, AchievementScreen.tsx}`, `src/features/lesson/exercises/{Intro,Choice,Build,Match,Fill,Listen,Respond,Speak}.tsx`, `src/services/speech/{tts.ts, stt.ts}`

**Interfaces:**
- Consumes: `checkAnswer`, `matchKeywordGroups`, `brain.evaluate`, `useSession().submitLesson/loseHeart`, `<BrunoMascot>`, core components (Task 8).
- Produces: `buildQueue(lesson, caps: { stt: boolean })`, `engineReducer(state, action)` with actions `answer`, `checkStart`, `checkResult`, `continue`, `skip`; `canCheck`, `progress` derived values.

- [ ] Step 1: Tests: `buildQueue` drops `speak` when `stt` is false; wrong result re-queues the exercise at the end and does not advance progress; `checkStart` while `status === 'checking'` is a no-op; progress reaches 1 only after every original exercise is correct.
- [ ] Step 2–4: fail → implement → pass.
- [ ] Step 5: Screens per spec §9.4–9.5 and §11 (Enter / 1–4 / Backspace / Esc keys; re-queue; heart loss; feedback sheet; completion → streak → achievement → `/ogren` with `state.completedLessonId`). Invalid or unknown `lessonId` → `<Navigate to="/ogren" replace>`.

### Task 8: Core components

**Files:** Create `src/components/{Button3D, ChoiceCard, ProgressBar, HexNode, StatPill, SpeechBubble, Modal, ContextCard, Odometer, Confetti, ListenButton}.tsx`, `src/components/icons/{TeaGlass, HoneyDrop, Heart}.tsx`

- [ ] Step 1: Build to spec §8 with brand-board visuals; `Button3D` variants `primary|reward|danger|secondary|ghost` + `idle` (looks inactive, still clickable). Verified visually on `/tasarim`.

### Task 9: App shell, learn path, Bruno hub, scenario, chat, email, league, profile

**Files:** `src/app/{App.tsx, router.tsx, RequireOnboarding.tsx, AppShell.tsx, NotFound.tsx}`, `src/features/learn/*`, `src/features/bruno-chat/*`, `src/features/league/*`, `src/features/profile/*`

- [ ] Step 1: Routes per spec §9 plus `/bruno/sohbet` and `/bruno/eposta`. Secondary pages lazy-loaded.
- [ ] Step 2: Path per §9.3 (honey fill on return, Bruno beside current node, popover, guide modal, right rail at `xl`).
- [ ] Step 3: Hub and scenario per §9.6 (dark ink scenario screen, goals, streaming, hint, debrief, disclaimer for doctor/nurse/lawyer); free chat; email workshop.
- [ ] Step 4: League §9.7 and profile §9.8 (swinging ID badge, stats, badges, settings with confirm dialogs).

### Task 10: Landing, onboarding, style guide

**Files:** `src/features/landing/*`, `src/features/onboarding/*`, `src/features/styleguide/StyleGuidePage.tsx`

- [ ] Step 1: Landing per §9.1 (single orchestrated hero moment, profession cycle 3.5 s, no scroll fade-ups). Onboarding per §9.2 (7 steps, direction-aware slide, name validation, ends inside the first lesson). `/tasarim` only when `import.meta.env.DEV`.

### Task 11: Content (parallel subagents)

**Files:** `src/content/courses/{developer,it,doctor}.ts`, `src/content/courses/intro/<9 ids>.ts` (or one `others.ts` exporting 9 courses), `src/content/scenarios/*.ts`, `src/content/errorRules.ts`, `src/content/chatIntents.ts`, `src/content/emailSamples.ts`; test `src/content/content.test.ts`

- [ ] Step 1: Content test: ids unique; every lesson 6–8 exercises with ≥ 3 types; `choice/fill.answer` in range; every `build/listen` accepted answer's words ⊆ tokens of first answer ∪ distractors; `fill` context contains exactly one `___`; `match` has 4–5 pairs; each `ErrorRule.example.wrong` fixed equals `example.right`; each scenario has ≥ 3 goals with patterns that match their own `hint`.
- [ ] Step 2: Subagents write content against `src/content/types.ts`; `npx vitest run src/content` → PASS.

### Task 12: Verification

- [ ] Step 1: `npm run typecheck`, `npm test`, `npm run build` → all exit 0; landing initial JS ≤ 200 KB gzip (from build output).
- [ ] Step 2: Browser pane at 375×812 and 1280×900: landing, onboarding, every exercise type, completion, path fill, hub, scenario, chat, email, league, profile. No horizontal overflow at 320 px.
- [ ] Step 3: design-is audit on the running app → `DESIGN-IS-<date>/`.
