# Quickstart: Validating the V5.3 Contrast Refinement

## Prerequisites

- Node.js (already installed; `npm run dev` / `npm run build` work in this repo today)
- `npm install` already run (`node_modules/` present)

## Run it

```powershell
npm run dev
```

Open the printed local URL. The landing page must open directly into a fullscreen, animating forest — no
controls of any kind.

## Manual validation scenarios (map to spec Acceptance Scenarios)

1. **No playground UI** (US1): View the page and inspect the DOM. Confirm there is no slider, text input,
   button other than none, counter, or version label — only the canvas (and, once added later, real
   content).
2. **Readability** (US2): Let the forest finish growing. From normal viewing distance (don't zoom in),
   confirm at least 3 trees are distinguishable and that at least one trunk can be traced into its fine
   branches against the foliage.
3. **Interaction** (US3): Move the pointer near a branch — expect a small, localized, damped wiggle and
   nearby leaves parting within ~36–48px. Click — expect a leaf poof + particles + regrowth within a few
   seconds, with every tree staying put.
4. **Reduced motion**: Enable `prefers-reduced-motion` (OS setting or DevTools emulation) and reload —
   forest should render fully-grown without continuous ambient animation.
5. **Mobile**: Use DevTools device emulation (or a real phone) at a narrow viewport — forest should
   re-layout and remain readable; touch should pan/tap without blocking page scroll (there is nothing to
   scroll yet, but the listeners must not call `preventDefault` on the whole page).

## Visual regression (dev-only)

For before/after comparison, temporarily force the dev-only fixed seed (`140795362`, organic `0.85`) via
the `createForest(canvas, { seed: '140795362' })` option in a local scratch harness, render at a fixed
viewport (e.g. 1280×800 and 390×844), and screenshot. Compare bark-vs-foliage separation against the
original `ascii-forest-v5.3-reference.html` rendered at the same seed/viewport. This harness is dev-only
and must not be wired into `npm run build`'s entry point.

## Build

```powershell
npm run build
```

Must complete with zero errors (spec SC-007). `npm run preview` can be used to sanity-check the production
bundle before deploy.

## Non-goals for this quickstart

- No automated test suite is introduced by this feature (see `plan.md` Technical Context — Testing).
- No final typography/copy is validated here — only that a temporary overlay can achieve WCAG AA contrast
  locally without dimming the whole scene (spec User Story 4).
