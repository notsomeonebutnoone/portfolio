# Design system (Kargul studio register)

One rule per line, with its reason. Dated when set or corrected.

- 2026-12-23 · Square corners everywhere, because the studio register reads confident and precise.
- 2026-12-23 · Greys only, plus one vermilion accent (#FF4A2E), because one accent keeps the eye on the single primary action.
- 2026-12-23 · The accent goes on the primary button, the arena's abilities and the top heatmap level only, so it always means "look here".
- 2026-12-23 · One status green (#1EAE60) marks the live arena and nothing else.
- 2026-12-23 · Light (#EFEFEF) and dark (#121212) sections take turns, because the change of ground separates sections without lines.
- 2026-12-23 · Geist for text, Geist Mono for dates, counts and indexes, because tabular data should line up.
- 2026-12-23 · Buttons are 54px tall with 24px padding; the nav button is 42px.
- 2026-12-23 · Uppercase labels are 11px semibold with +0.06em tracking.
- 2026-12-23 · Every colour is a token in assets/site.css; components never use raw hex.
- 2026-12-23 · Icons come from Lucide (brand X mark from theSVG), never drawn by hand.
- 2026-12-23 · Motion: ease-out cubic-bezier(0.23,1,0.32,1), 150-300ms, press scales to 0.96, reduced motion respected.
- 2026-12-23 · The arena's motion has one job: show the four fighters' abilities. The roster chip and caption name each move as it fires. It pauses off-screen and starts paused under reduced motion.
- 2026-12-23 · All work lives in one index (assets/work-data.js) with filters, instead of separate software, hardware, GTM and social pages.
- 2026-12-23 · Arena fighters are ready-made CC0 VRoid sample avatars (credited in the footer), slimmed to about 3 MB each; the primitive fighters load if they can't.
