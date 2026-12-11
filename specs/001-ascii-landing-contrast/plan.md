# Implementation Plan: Interactive ASCII Portfolio Landing Page — V5.3 Contrast Refinement

**Branch**: `001-ascii-landing-contrast` | **Date**: 2026-12-07 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-ascii-landing-contrast/spec.md`

## Summary

Replace the current uncommitted, mint-palette, playground-style forest in `src/App.jsx` with a
production React landing page that renders the V5.3-anatomy ASCII forest directly, fullscreen, with no
visible controls. The branch/tree generation math is ported from `ascii-forest-v5.3-reference.html`
unchanged (layout, recursive `grow()`, curvature, thickness formula). The actual engineering work is a
new rendering/shading layer (palette, directional bark/foliage shading, glyph & luminance mapping,
compositing order) that fixes trunk-vs-foliage contrast, plus a clean module boundary so the generation
engine, the production `ForestCanvas` component, and a future typography content layer are independently
replaceable. No new runtime dependencies are introduced.

## Technical Context

**Language/Version**: JavaScript (ES2022+), React 19 function components + hooks

**Primary Dependencies**: `react`, `react-dom` (existing); `vite` 7 + `@vitejs/plugin-react` (existing,
dev-only). No new runtime or dev dependency is added.

**Storage**: N/A — purely client-side procedural generation, no persistence

**Testing**: No automated test runner exists in this repo today. Validation for this feature is
browser-rendered visual regression (matching seed/viewport screenshots, before vs. after) plus
`npm run build` as a compile gate, per spec Success Criteria. Introducing a test framework is out of
scope (`YAGNI`, avoids unrelated-dependency churn) unless the user asks for one later.

**Target Platform**: Evergreen desktop + mobile browsers (Canvas2D, `ResizeObserver`, pointer events),
static hosting on GitHub Pages under the existing `/Hello-World/` base path

**Project Type**: Web — single-page React frontend (no backend)

**Performance Goals**: Sustain the existing ~30 fps animation cadence (`frame` loop throttled like the
V5.3 reference) on mid-range mobile; forest rebuild on resize must not visibly stall input

**Constraints**: No visible playground UI in production; one internal world seed with deterministic
substreams; V5.3 anatomy behaviorally unchanged for matching seed/viewport/config; `prefers-reduced-motion`
respected; pointer-avoidance radius ≈ 36–48 CSS px; must not break the existing GitHub Pages deploy
workflow

**Scale/Scope**: One landing page, one canvas, 6–9 trees per the V5.3 reference config — not a
multi-page app

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|---|---|---|
| I. V5.3 Anatomy Authority | `lib/forest/geometry.js` is a direct port of `makeLayout`/`makeWood`/recursive `grow()` from the V5.3 reference; no formulas altered; thickness formula kept verbatim; no central tree, no V6.x algorithm | PASS |
| II. Production-Only Interface | `ForestCanvas`/`LandingPage` import only the generation+render engine; any dev/diagnostic view lives outside the production entry (`import.meta.env.DEV`-gated or a separate, unbundled dev file) and ships no UI in `npm run build` output | PASS |
| III. Deterministic Single-Seed Generation | One `world` seed per mount, feeding named substreams (`stream(key, n)` pattern from V5.3); production seed is generated once per page load (crypto RNG) per spec Clarifications, never user-entered | PASS |
| IV. Contrast & Readability by Rendering, Not Geometry | All contrast work isolated to `lib/forest/render.js` (palette, luminance mapping, compositing order); zero edits to branch-width/geometry formulas | PASS |
| V. Typography-Ready Separation | `ForestCanvas` renders only the canvas; `LandingPage` composes it with a sibling (currently empty) content layer; canvas never draws text glyphs for copy | PASS |

No violations — Complexity Tracking table is not needed.

## Project Structure

### Documentation (this feature)

```text
specs/001-ascii-landing-contrast/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── forest-engine.md # Internal module contract (no external API)
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── lib/
│   └── forest/
│       ├── random.js        # hash(), rng(), stream() substreams — port of V5.3 seed utilities
│       ├── geometry.js       # makeLayout/makeWood/grow — V5.3 anatomy, unchanged math
│       ├── foliage.js        # makeCrowns/leaf placement — V5.3 math, unchanged
│       ├── render.js         # NEW: palette, directional shading, glyph/luminance, compositing
│       ├── interaction.js    # deform/poof/particle physics — ported from V5.3
│       ├── config.js         # hard-coded cfg ranges + organic=0.85 + production seed policy
│       └── index.js          # createForest(canvas, opts) → { resize, destroy } lifecycle
├── components/
│   ├── ForestCanvas/
│   │   ├── ForestCanvas.jsx  # mounts/unmounts lib/forest engine on a <canvas>, handles
│   │   │                     # ResizeObserver + prefers-reduced-motion + pointer/touch wiring
│   │   └── ForestCanvas.css
│   └── LandingPage/
│       ├── LandingPage.jsx   # fullscreen layout: <ForestCanvas/> + future content-layer slot
│       └── LandingPage.css
├── App.jsx                   # renders <LandingPage/> only
├── App.css                   # trimmed to app-level concerns
├── index.css                 # global reset/background (kept)
└── main.jsx                  # unchanged
```

**Structure Decision**: Web — single React frontend. Generation/physics/rendering logic moves out of
`App.jsx` into `src/lib/forest/` (framework-agnostic, unit-testable in isolation later if a test runner
is added). `src/components/ForestCanvas` is the only place that touches React lifecycle for the engine.
`src/components/LandingPage` is the production composition root and the seam where future typography is
added without touching the engine. No `src/dev/` playground is wired into the Vite build input, so it
never ships; a `import.meta.env.DEV`-gated diagnostic toggle (dev server only) is the only debug surface,
satisfying FR-014.

## Complexity Tracking

Not applicable — no Constitution Check violations.
