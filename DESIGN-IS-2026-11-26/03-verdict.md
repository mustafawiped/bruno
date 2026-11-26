# 03 — Verdict

**NEW DESIGN.** No Bruno interface has shipped; the design document and brand board are the first real decisions, so there is nothing to refine or redesign yet.

Highest-leverage moves for the first build, each tied to a principle:

1. **#2 Useful.** The primary task (daily lesson → feedback → path) must complete with no detours: onboarding ends by opening the first lesson directly, and "Kontrol et" / "Devam et" stay in the same place on every exercise. Anchor: spec §9.2 step 7, §9.4.
2. **#4 Understandable.** One colour means one thing everywhere: turquoise = do this, honey = earned, coral = mistake. Every state also has an icon and text, never colour alone. Anchor: spec §7.1 rules.
3. **#10 As little design as possible.** Bruno is the only bold element. No scroll-triggered fade-ups, no decorative gradients, no soft grey card shadows; the only autonomous motion is Bruno's idle life and the current path node's pulse. Anchor: spec §7.4, §9.1.
4. **#6 Honest.** No guilt notifications, no confirmshaming on the exit dialog, no fake testimonials or statistics, AI feedback labelled as Bruno's evaluation, microphone off until the user consents. Anchor: spec §2 anti-goals, §9.4 microphone note, §9.6.
5. **#8 Thorough.** Every screen ships its empty, loading, error, success, focus and "not ready" states before it counts as done. Anchor: spec §9.9.

After Phase 1 is built, run this audit again on the running app; the expected verdict then is REFINE or REDESIGN based on evidence.
