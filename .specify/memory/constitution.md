<!--
Sync Impact Report
- Version change: 1.0.0 → 1.1.0 (product direction change: personal portfolio →
  React learning archive for course MĐ501274)
- Modified principles: II (Production-Only Interface) — reworded for the forest
  as a decorative background behind a real exercise menu, not a standalone
  fullscreen page with no content
- Added principles: VI. Learning Archive Architecture & Exercise Independence
- Added sections: none (Technology & Interaction Constraints extended with
  exercise-module notes)
- Removed sections: none; no principle was removed or weakened — V5.3 anatomy
  authority and contrast-by-rendering remain NON-NEGOTIABLE
- Templates requiring updates: .specify/templates/plan-template.md (✅
  compatible), .specify/templates/spec-template.md (✅ compatible),
  .specify/templates/tasks-template.md (✅ compatible)
- Follow-up TODOs: none
-->
# Ứng dụng Web Learning Archive Constitution

## Core Principles

### I. V5.3 Anatomy Authority (NON-NEGOTIABLE)
The tree/branch generation geometry in `ascii-forest-v5.3-reference.html` is the
single source of truth for anatomy. `makeLayout()`, `makeWood()`, the recursive
`grow()` logic, branch curvature, subdivision, angles, length relationships,
thickness/tapering (`S * (0.017 + cfg.thickness * 0.030) * v(0.8, 1.18)`), and
seeded branch generation MUST be preserved. For a matching seed, viewport, and
configuration, generated branch geometry MUST remain equivalent to the V5.3
baseline. Later experimental anatomies (e.g. V6.x crown-shyness/branch systems,
central radial trees) MUST NOT replace this baseline. Increasing branch
thickness MUST NOT be used as a shortcut for visibility; contrast problems are
solved by rendering, not geometry.

### II. Production-Only Interface
The forest canvas is a decorative background layer behind the real learning
archive interface (the exercise menu on `#/`, and each exercise's own UI under
`#/bt3`, `#/bt4`, ...). Production pages MUST NOT expose forest-generation
controls — no organic-morphology sliders, world-seed inputs, random-world
buttons, replay/poof buttons, foliage-visibility toggles, central-tree toggles,
config-export buttons, debug counters, or version labels. Hiding a playground
with CSS is NOT sufficient — the generation engine MUST be architecturally
separated from any playground/lab UI, so production bundles never ship that
UI. Debug or diagnostic views MAY exist only in development-only code paths
excluded from the shipped build.

### III. Deterministic Single-Seed Generation
All procedural randomness MUST derive from one world seed through independent,
named deterministic substreams, so adding or changing one subsystem does not
perturb unrelated subsystems. The same seed, viewport dimensions, and
configuration MUST reproduce the same forest. Tuning values (including organic
morphology, default 0.85, and the regression seed `140795362`) are internal,
curated, hard-coded configuration — never exposed as end-user controls in
production.

### IV. Contrast & Readability by Rendering, Not Geometry
Trunks, major branches, fine branches, foliage masses, smaller foliage
clusters, and negative space between crowns MUST remain visually distinguishable
at normal screen size and from a distance. This is achieved through palette
choice, directional shading (coherent with a single light direction across bark
and foliage), ASCII glyph/luminance mapping, and draw/compositing order.
Washed-out colors, random per-character color noise, excessive thickness,
artificial outlines, and blank halos around branches MUST NOT be used to
achieve separation.

### V. Typography-Ready Separation of Concerns
The decorative canvas and the future semantic HTML content layer (name,
introduction, navigation, calls to action) MUST remain architecturally
separate. The canvas MUST NOT bake typography into rendered glyphs. Future
foreground text MUST be real HTML — accessible, selectable, responsive — and
MUST be able to reach WCAG AA contrast (4.5:1 normal text, 3:1 large text)
against its effective background via localized contrast treatment, not global
dimming/blurring of the whole scene.

## Technology & Interaction Constraints

Stack: React 19, Vite 7, plain JavaScript/CSS, HTML Canvas, deployed to GitHub
Pages under the existing Vite `base` path — no new frameworks or unnecessary
external dependencies. Interaction MUST preserve: anchored tree roots; gentle
pointer tracking; localized, damped wiggle on contact; leaf avoidance within an
approximately 36–48 CSS-pixel radius with subtle, hard-coded boundary
distortion; click-triggered poof with gravity-driven particles and natural
leaf regrowth; stable overall composition during interaction. Interactions
MUST support desktop mouse and mobile touch, MUST NOT globally disable page
scrolling, MUST respect `prefers-reduced-motion`, and MUST NOT let navigation
links, exercise controls, or text selection trigger unwanted poof. Animation
frames, event listeners, and `ResizeObserver` instances MUST be cleaned up on
React unmount, including under React StrictMode's double-invoke of effects.

## Learning Archive Scope

### VI. Learning Archive Architecture & Exercise Independence
This project is a React learning archive for course Ứng dụng Web (MĐ501274),
not a personal portfolio; portfolio-specific sections or content MUST NOT be
implemented here. Each exercise (`src/exercises/BT3/`, `src/exercises/BT4/`,
...) MUST be an independently mountable module reachable by its own hash route
(`#/bt3`, `#/bt4`, ...) that does not depend on another exercise's internal
state or components; shared, non-academic helpers (e.g. product sample data)
MAY be reused across exercises. The forest engine (`src/lib/forest/`) MUST stay
separate from exercise components and MUST be mounted only where required
(the landing page), never inside an exercise's content area. Exercises MUST
match their assigned university document scope exactly — no unrequested
architecture (state managers, backend calls, authentication, persistence)
beyond what the exercise asks for. All routes MUST keep working via direct
link and browser back/forward navigation, and the production build MUST
remain deployable to GitHub Pages unchanged.

## Development Workflow

Spec Kit (`/speckit-*` commands, Copilot integration, PowerShell scripts) is
the governance workflow for features in this repository: constitution → specify
→ (clarify) → plan → tasks → (analyze) → implement → validation. Visual changes
to the forest MUST be validated against actual browser rendering (screenshots
at matching seed/viewport), not compilation alone, before being considered
complete. Changes that touch V5.3 anatomy, introduce new architecture, or
finalize typography design MUST be approved by the project owner before
implementation.

## Governance

This constitution supersedes ad hoc practices for this repository. Amendments
are made via `/speckit-constitution`, require an explicit Sync Impact Report,
and MUST increment `CONSTITUTION_VERSION` using semantic versioning (MAJOR for
incompatible principle removals/redefinitions, MINOR for new/expanded
principles, PATCH for clarifications). Plans and tasks produced by
`/speckit-plan` and `/speckit-tasks` MUST be checked against these principles
before implementation begins; any deviation MUST be justified in the plan's
Complexity Tracking section or rejected.

**Version**: 1.1.0 | **Ratified**: 2026-12-07 | **Last Amended**: 2026-12-11
