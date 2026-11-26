# 04 — Handoff prompt

````
/make-plan Design the Bruno web frontend (Phase 1) from scratch.

Primary user: a Turkish-speaking professional or career starter (software developer, IT support technician, doctor, plus 9 other professions) who needs English for real work situations.
Primary task: finish a 5–10 minute daily lesson of profession-specific English, then practise one real work scenario with Bruno, an AI-powered brown bear mascot who wears the outfit of the chosen profession.
Constraints: React 19 + Vite 8 + Motion 14 + Tailwind CSS 4; Turkish UI and English content; Gemini is called only from the backend in Phase 2, so Phase 1 uses mock services behind async interfaces; fonts self-hosted (Bricolage Grotesque, Atkinson Hyperlegible Next and Mono); WCAG AA contrast; prefers-reduced-motion respected; 60 fps on a mid-range Android phone. Palette: Turkuaz #1CC8B4 (action, correct), Bal #FFB627 (earned), Mercan #FF5A4E (mistake), Mürekkep #0E2F35 (text), Sis #F2F7F6, white. The brand board at docs/design/brand-board.html is the binding reference for the mascot drawing, moods, outfits and core components.

Non-goals (do not design these now):
- Real authentication, payments or subscriptions
- Dark mode (tokens must allow it later)
- Native mobile apps, placement test, profession sub-specialties

Reference principles to optimize for, in order:
1. Useful (#2) — onboarding ends inside the first lesson; check and continue buttons never move; wrong answers return at the end of the lesson.
2. Understandable (#4) — turquoise always means "do this", honey always means "earned", coral always means "mistake", and each is paired with an icon and text.
3. As little design as possible (#10) — Bruno is the one bold element; no scroll fade-ups, no decorative gradients, no soft grey card shadows; only Bruno's idle life and the current path node move on their own.

Top moves from the audit (verbatim):
1. #2 Useful: the primary task (daily lesson → feedback → path) must complete with no detours: onboarding ends by opening the first lesson directly, and "Kontrol et" / "Devam et" stay in the same place on every exercise. Evidence: spec §9.2 step 7, §9.4.
2. #4 Understandable: one colour means one thing everywhere: turquoise = do this, honey = earned, coral = mistake; every state also has an icon and text. Evidence: spec §7.1 rules.
3. #10 As little design as possible: Bruno is the only bold element; the only autonomous motion is Bruno's idle life and the current path node's pulse. Evidence: spec §7.4, §9.1.
4. #6 Honest: no guilt notifications, no confirmshaming on the exit dialog, no fake testimonials or statistics, AI feedback labelled as Bruno's evaluation, microphone off until the user consents. Evidence: spec §2, §9.4, §9.6.
5. #8 Thorough: every screen ships its empty, loading, error, success, focus and "not ready" states. Evidence: spec §9.9.

Deliverables for the plan:
- Information architecture (routes: /, /baslangic, /ogren, /ders/:lessonId, /bruno, /bruno/senaryo/:scenarioId, /lig, /profil, /tasarim)
- Primary flow wireframe (landing → onboarding → first lesson → lesson end → path honey fill)
- Token decisions (type scale 12/14/16/18/21/24/36/48/60/72, 4px spacing scale, 6 core colours plus three 7-step ramps)
- States checklist (empty, loading, error, success, focus, disabled/not ready) for every screen
- Honesty audit on every user-facing string before ship

Anti-patterns to guard against (specific to NEW):
- Decoration without function
- Novel interactions without precedent
- Copy that overpromises
- Designing for screens the Non-goals list excluded
````
