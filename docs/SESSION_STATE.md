# Session State — Ứng dụng Web Learning Archive (MĐ501274)

Living memory for this repo across context resets. Update at meaningful checkpoints, especially
right before a compaction. Do not restart research already recorded here.

## 1. Current objective
1. Validate Exercise 3 (`src/exercises/BT3/`) against its acceptance tests; keep Exercise 4 untouched.
2. Resume ASCII forest polish: confirm/fix leaf-regrowth-after-poof, then US3/US4/Polish tasks in
   `specs/001-ascii-landing-contrast/tasks.md`.
3. Keep `.specify/` and `specs/` in sync with the product-direction change (portfolio → learning archive).

## 2. Approved decisions
- Product is a React learning archive for course **Ứng dụng Web (MĐ501274)**, not a personal portfolio.
  Routes: `#/` (archive menu + decorative forest), `#/bt3`, `#/bt4`.
- **V5.3 branch/tree anatomy is authoritative and untouched** (`src/lib/forest/geometry.js`,
  `foliage.js` math ported verbatim). Do not replace with V6.x Voronoi/space-colonization geometry.
- Forest contrast problem is solved by **rendering only** (`src/lib/forest/render.js`): relative
  bark-vs-foliage cutoff + redesigned non-overlapping bark/leaf palettes + ink floor + shared
  directional light (`LIGHT_DIR` in `config.js`, upper-left) + foliage AO at cluster seams.
- One deterministic world seed with named substreams (`random.js`); production uses a fresh
  `crypto.getRandomValues` seed per mount; dev/regression constant seed is `"140795362"`.
- `organic` default `0.85`, hard-coded; no production sliders/inputs/debug UI of any kind.
- All forest state lives inside a per-call `state` object in `createForest()` (no module globals) —
  required for React 19 StrictMode double-invoke safety.
- Forest engine (`src/lib/forest/`) architecturally separate from exercise components
  (`src/exercises/BT3`, `BT4`); mounted only inside `LandingPage`, never inside an exercise.
- Exercise 3 scope is strictly Components/Props/basic state — no cart, no auth, no Redux (see
  Constitution Principle VI and mission brief §5).
- Spec Kit (`.specify/`, `specs/001-ascii-landing-contrast/`) is the governance workflow; restored
  from `Hello-World-backup-20261211-085006` after the app-source migration, then amended (constitution
  v1.1.0, spec.md amendment note) rather than rewritten from scratch.

## 3. Rejected approaches and reasons
- **V6.2/V6.3 Voronoi-ish crown geometry as the production anatomy baseline** — rejected; V5.3 branch
  generation is the approved anatomy, V6.x was only ever an artistic-direction reference.
- **Increasing branch thickness to fix bark/foliage contrast** — rejected; contrast must come from
  palette/shading/compositing, not geometry (Constitution Principle I & IV).
- **Screenshot-based "eyeballing" of color/contrast** — rejected as unreliable in this tool environment;
  `screenshotPage` downscales/compresses small monospace glyphs into misleading colored static. Use
  `page.evaluate(() => ctx.getImageData(...))` pixel analysis instead for any quantitative color claim.
- **Building a persistent dev-comparison harness file (T020/T021)** — deferred/skipped; direct pixel
  analysis already proved the contrast fix (18.5 → 51.8 luminance-gap units), so the extra harness file
  was judged not worth the added surface area. Revisit only if a reviewer specifically wants a visual
  side-by-side artifact.
- **Fullscreen forest page with literally zero other HTML content** — superseded by the product-direction
  update: the forest is now a decorative background behind the real archive menu; "no playground
  controls" still applies, "no other content at all" does not.
- **Rewriting spec.md/tasks.md from scratch for the new direction** — rejected per explicit instruction;
  amended in place (dated amendment notes) instead, to preserve the still-valid forest-contrast decisions.

## 4. Current implementation status
- `src/App.jsx`: hash-router (`#/`, `#/bt3`, `#/bt4`), renders `LandingPage` or an exercise shell.
- `src/components/LandingPage/`: fullscreen `<ForestCanvas/>` background + real archive menu
  (`archive-panel`, links to BT3/BT4) in the content-layer `<div>`.
- `src/components/ForestCanvas/`: mounts `createForest()` via `useEffect` + `ResizeObserver`, reads
  `prefers-reduced-motion` once, `touch-action: pan-y`.
- `src/lib/forest/{random,config,geometry,foliage,interaction,render,index}.js`: complete, matches the
  pre-migration backup byte-for-byte (verified via file hash, see §7). Contrast fix in `render.js` is
  the only geometry-adjacent file touched for the artistic brief; it is a rendering-only change.
- `src/exercises/BT3/`: `Exercise3.jsx` (student grid + product grid + running total),
  `StudentCard.jsx` (reusable), inline `ProductCard` in `Exercise3.jsx` (not yet split into its own
  file — mission's proposed structure suggested a separate `ProductCard.jsx`; functionally equivalent,
  low-priority cleanup only), `exercise3.css`. Uses shared `src/exercises/products.js` (Laptop Dell
  15,000,000đ / Samsung Galaxy 8,000,000đ / Logitech mouse 500,000đ — matches acceptance totals).
- `src/exercises/BT4/`: `Exercise4.jsx`, `ProductCard.jsx`, `CartSummary.jsx` — untouched this session.
- `.specify/` + `specs/001-ascii-landing-contrast/`: restored from backup, constitution bumped to
  1.1.0, spec.md amended, tasks.md T001–T019 marked done after reconciliation (see §7).

## 5. Relevant files
- `docs/SESSION_STATE.md` — this file.
- `.specify/memory/constitution.md` — v1.1.0, Principles I–VI.
- `specs/001-ascii-landing-contrast/{spec.md,plan.md,research.md,data-model.md,tasks.md,quickstart.md,contracts/forest-engine.md}`.
- `src/lib/forest/*.js` — forest engine (geometry/foliage untouchable, render.js is the contrast fix).
- `src/components/{LandingPage,ForestCanvas}/*` — mounting/composition.
- `src/exercises/{BT3,BT4}/*`, `src/exercises/{catalog,products}.js`.
- `C:\Users\PC\OneDrive\Documents\My Works\UDA\Hello-World-backup-20261211-085006` — read-only recovery
  source for anything missing from the current tree (pre-migration state, includes old Spec Kit docs
  and the previous portfolio App.jsx/App.css for reference only — must not be restored wholesale).

## 6. Fixed seed and visual baseline
- Dev/regression seed: `"140795362"` (string, passed to `createSeed`/substreams).
- Default `organic`: `0.85`.
- Light direction: `LIGHT_DIR = normalize({x:-0.55, y:-0.82})` (upper-left), shared by bark and foliage.
- Contrast baseline measured via `getImageData` (darkest-bark-pixel vs darkest-leaf-pixel luminance,
  0–255 scale): V5.3 original gap ≈ **18.5**; current `render.js` gap ≈ **51.8** (~2.8× separation).
- Background `#F3EEE2`; bark palette luminance ~0.03–0.25; leaf palette luminance ~0.31–0.60 (engineered
  non-overlapping, ~0.06 margin).

## 7. Verified test results (this session, 2026-12-11, via `npm run dev` + Playwright on localhost:5174)
- [x] `npm run build` succeeds post-migration (50 modules, no errors, `dist/` ~245KB JS).
- [x] File-hash reconciliation: all 7 `src/lib/forest/*.js` files identical between workspace and
  pre-migration backup — forest engine survived migration with no regression.
- [x] Exercise 3 full acceptance pass (all 12 criteria): both StudentCards render correct data; totals
  Laptop→15.000.000đ, +Samsung→23.000.000đ, +Mouse→23.500.000đ, +Laptop again→38.500.000đ (exact);
  reload resets to `Tổng số tiền: 0 đ`; usable at 390×844 with no horizontal overflow; zero console
  errors/pageerrors observed.
- [x] Exercise 4 spot-check: route loads, product grid + empty cart render correctly, untouched.
- [x] **Leaf regrowth after `poof()` — RESOLVED, does NOT reproduce.** Measured canvas-wide non-background
  pixel coverage (stride-7 `getImageData` sample) before/after a click away from the archive panel:
  `0.365 (before) → 0.10 (t=0.2s) → 0.08 (t=2s) → 0.25 (t=3s) → 0.368 (t=4s, plateaus)`. Full dip-then-
  recover cycle completes in ~4s, matching the V5.3 `grow = smooth(0, 0.7, age - max(birth, lastClick +
  1.8 + order*2))` formula (order ∈ [0,1) ⇒ max delay ≈ 3.8s + 0.7s fade ≈ 4.5s worst case). The
  previously suspected monotonic-decrease bug could not be reproduced in this session; most likely
  explanation is the earlier measurement/test setup (possibly clicking location, timing window, or a
  stale page state), not a real code defect — the ported math is correct as written.
- [x] `prefers-reduced-motion: reduce` (via `page.emulateMedia`): confirmed rAF loop stays stopped while
  idle (two samples 0.8s apart identical), click still triggers poof+full regrowth (coverage
  0.377→0.09→0.33 over 4s, loop wakes via `onActivity` and re-settles) — matches the designed
  "settle and stop, wake on activity" behavior in `index.js`.
- [x] Mobile viewport (390×844): no horizontal overflow (`scrollWidth === innerWidth === 390`), pointer
  click on canvas works, no console errors. True touch-event emulation was not exercised (Playwright
  `touchscreen.tap` requires a `hasTouch` browser-context option not available via the current tool
  surface); mouse/pointer-event coverage is a reasonable proxy since the engine uses the unified Pointer
  Events API (`pointermove`/`pointerdown`/`pointerup`/`pointercancel`), not touch-specific handlers.
- [x] Navigation-over-canvas: clicking an archive menu link (which visually overlaps the canvas) navigates
  correctly instead of being intercepted by the forest's pointer handling — confirms spec FR-012 holds.
- [x] React 19 StrictMode: `main.jsx` already wraps `<App/>` in `<StrictMode>`; all dev-server testing in
  this session (multiple reloads, route changes, clicks) ran under StrictMode's mount→cleanup→mount with
  zero console/page errors and no observed double-animation/leak symptoms — reasonable evidence of
  `destroy()` safety, though no explicit rapid-mount/unmount stress test was scripted.
- [ ] Not independently re-verified this session: exact device-pixel-ratio behavior of the 36–48px pointer
  radius on a real high-DPI display (code inspection only); production GitHub Pages deploy (no push/deploy
  was performed, per instruction not to deploy without approval).

## 8. Remaining tasks
1. (Optional/low priority) Split inline `ProductCard` out of `src/exercises/BT3/Exercise3.jsx` into its
   own `ProductCard.jsx` file to match the mission's suggested file layout — purely cosmetic, not required
   by any acceptance test.
2. Commit the current working tree (constitution v1.1.0, spec amendment, tasks.md reconciliation,
   `docs/SESSION_STATE.md`) once the user approves — nothing has been committed/pushed this session.
3. Decide whether to keep `ascii-forest-v6.3.html` in the repo root (Phase 1 artifact, unrelated to the
   current architecture) or remove it — not addressed by the current mission brief either way.
4. If desired later: a scripted rapid mount/unmount stress test for `createForest`/`ForestCanvas` beyond
   the incidental StrictMode coverage observed this session.

## 9. Next implementation step
All priority-1 (Exercise 3) and priority-2 (forest regrowth/interaction) work from the mission brief is
now validated. Awaiting user direction on whether to commit this state, continue with the optional
cleanup in §8, or move on to a new task.
