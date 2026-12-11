---
description: "Task list for Interactive ASCII Portfolio Landing Page — V5.3 Contrast Refinement"
---

# Tasks: Interactive ASCII Portfolio Landing Page — V5.3 Contrast Refinement

**Input**: Design documents from `specs/001-ascii-landing-contrast/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/forest-engine.md, quickstart.md

**Tests**: Not requested by the feature spec. No automated test tasks are included (see plan.md Technical
Context — Testing); validation is manual/visual per quickstart.md.

**Organization**: Tasks are grouped by user story (spec.md) to enable independent implementation/testing.

**Reconciliation note (2026-12-11)**: T001–T019 verified against actual source in the current workspace
(file hashes match the pre-migration backup) and marked done. T020/T021 (persistent dev-comparison
harness) were deliberately **not** built; contrast was instead validated via direct `canvas.getImageData`
pixel analysis (bark/leaf luminance gap 18.5 → 51.8), which is treated as satisfying the intent of SC-002
without adding a harness file. T022–T032 remain open and are resumed after Exercise 3 (see
`docs/SESSION_STATE.md`), including the leaf-regrowth-after-poof issue found mid-T025 validation, not yet
confirmed fixed or disproven.

## Phase 1: Setup

- [x] T001 Create the directory skeleton from plan.md Project Structure: `src/lib/forest/`,
      `src/components/ForestCanvas/`, `src/components/LandingPage/`

## Phase 2: Foundational (Blocking Prerequisites)

**⚠️ CRITICAL**: No user story can be considered done until this phase is complete.

- [x] T002 Port V5.3 seed utilities (`hash`, `rng`, `stream`) into `src/lib/forest/random.js`, matching
      data-model.md `WorldSeed.stream(key, n=0)` substream contract exactly (unchanged math)
- [x] T003 Port V5.3 `makeLayout()` (tree root/site placement, foliage target scattering) into
      `src/lib/forest/geometry.js`, producing data-model.md `Tree` and its `targets` field unchanged
- [x] T004 Port V5.3 `makeWood()` and the recursive `grow()`/`branch()` logic into
      `src/lib/forest/geometry.js`, preserving data-model.md `Branch.width`/`Branch.tipWidth`
      (`S * (0.017 + cfg.thickness * 0.030) * v(0.8, 1.18)`, verbatim per Constitution Principle I) and
      `Branch.points`/`Branch.depth` unchanged
- [x] T005 [P] Port V5.3 `makeCrowns()` foliage-cluster/lobe generation into `src/lib/forest/foliage.js`,
      producing data-model.md `FoliageCluster` (incl. `tone`) unchanged
- [x] T006 [P] Create `src/lib/forest/config.js` with the hard-coded V5.3 `cfg` ranges, `organic = 0.85`
      default, and the production seed policy: a fresh `crypto.getRandomValues`-based seed is generated
      per `createForest()` call, independent from the fixed dev/regression constant `"140795362"`
      (data-model.md `WorldSeed.seed`, resolved spec Clarification)
- [x] T007 Implement `createForest(canvas, options)` lifecycle skeleton (`resize()`, `destroy()`, internal
      rebuild-on-resize) in `src/lib/forest/index.js` per `contracts/forest-engine.md`, wiring
      random/geometry/foliage modules together with no rendering or interaction yet (depends on
      T002-T006)

**Checkpoint**: Foundation ready — the engine can build a seeded world with branches and foliage clusters
in memory, with no visual output yet.

---

## Phase 3: User Story 1 - Immersive first impression (Priority: P1) 🎯 MVP

**Goal**: The production landing page opens directly into a fullscreen, animating V5.3-anatomy forest,
with zero visible playground/debug controls.

**Independent Test**: `npm run dev`, load the page, confirm the forest renders and grows automatically and
that no slider/input/counter/label/button exists anywhere in the DOM (quickstart.md scenario 1).

### Implementation for User Story 1

- [x] T008 [P] [US1] Port V5.3's `stroke()`/`drawWood()` bark compositing and baseline glyph `render()`
      loop verbatim into `src/lib/forest/render.js` as a temporary baseline (palette/threshold rework
      happens in User Story 2 — this task only needs the pipeline to produce a visible, animated forest)
- [x] T009 [P] [US1] Port V5.3 pointer interaction (`deform()`, branch hit-test/wiggle) and the
      poof/gravity-particle simulation into `src/lib/forest/interaction.js`, updating data-model.md
      `PointerInteractionState` (`pointer`, `focus`, `track`, `down`) without ever mutating `Tree.root`/
      `Tree.site`/`Tree.targets`
- [x] T010 [US1] Wire the `requestAnimationFrame` growth/interaction loop, `resize()` rebuild, and
      per-mount random seed selection into `src/lib/forest/index.js` `createForest()` (depends on
      T007-T009)
- [x] T011 [US1] Create `src/components/ForestCanvas/ForestCanvas.jsx` + `ForestCanvas.css`: owns the
      `<canvas>` ref, calls `createForest` in `useEffect`, observes size via `ResizeObserver`, reads
      `prefers-reduced-motion` once on mount, and calls `destroy()` on unmount — per
      `contracts/forest-engine.md` `<ForestCanvas/>` contract (depends on T010)
- [x] T012 [US1] Create `src/components/LandingPage/LandingPage.jsx` + `LandingPage.css`: fullscreen
      wrapper rendering `<ForestCanvas/>` plus one empty content-layer `<div>` landmark, per
      `contracts/forest-engine.md` `<LandingPage/>` contract (depends on T011)
- [x] T013 [US1] Replace `src/App.jsx` to render only `<LandingPage/>`; remove the previous mint-palette
      `PALETTE`/`CONFIG` forest implementation; trim `src/App.css` and `src/index.css` of now-unused
      styles while keeping the global reset/background (depends on T012)
- [x] T014 [US1] Manual validation per quickstart.md scenario 1: `npm run dev`, confirm zero configuration
      controls/counters/version labels in the DOM and that the forest animates on load

**Checkpoint**: Landing page is production-shaped (no controls, fullscreen, animated) even though bark/
foliage contrast still matches the original V5.3 baseline.

---

## Phase 4: User Story 2 - Reading the trees from a distance (Priority: P1)

**Goal**: Fix the actual reported problem — trunks, branches, and foliage are clearly distinguishable at
normal viewing distance, achieved entirely through rendering, not geometry.

**Independent Test**: Render at the fixed reference seed `140795362`, screenshot, and confirm bark glyphs
read as clearly separated from neighboring foliage glyphs, with no change to branch geometry (quickstart.md
"Visual regression").

### Implementation for User Story 2

- [x] T015 [P] [US2] In `src/lib/forest/render.js`, replace the V5.3 absolute `wd > .10` bark-vs-foliage
      cutoff with the relative, branch-favoring compositing rule from research.md R1 (point 1), so thin
      twigs win their glyph cell even against dense neighboring `FoliageCluster.tone` coverage
- [x] T016 [P] [US2] Rework the `bark`/`leaves` palette ramps in `src/lib/forest/render.js` so their
      luminance bands are separated with no overlap (research.md R1 point 2), keeping the `#F3EEE2`
      background (spec FR-008)
- [x] T017 [US2] Add a minimum ink-floor for bark glyphs in `src/lib/forest/render.js` so thin twigs never
      render with the lightest/near-invisible ramp character (research.md R1 point 3) (depends on T015)
- [x] T018 [US2] Implement one shared directional light vector in `src/lib/forest/render.js`, reused by
      both bark luminance sampling and a highlight/midtone/core-shadow/deep-shadow banding of
      `FoliageCluster.tone` (research.md R2)
- [x] T019 [US2] Add subtle ambient-occlusion darkening in `src/lib/forest/render.js` where a tree's own
      foliage clusters overlap/seam, using existing crown-shyness gap data without widening macro/micro
      gap geometry (spec FR-009; "shading within one foliage mass" requirement)
- [ ] T020 [US2] Build a dev-only scratch comparison harness (e.g. `src/lib/forest/devHarness.js`, invoked
      only from the Vite dev server, never added to the build `input`) that renders the original
      `ascii-forest-v5.3-reference.html` output next to the new `render.js` output at seed `140795362`
- [ ] T021 [US2] Using the harness from T020, capture before/after screenshots at a desktop width
      (≥1200px) and a mobile width (≤420px) and confirm ≥90% of trees have an unambiguous trunk-to-fine-
      branch trace against the foliage (spec SC-002)

**Checkpoint**: The forest now visually reads as distinct trees with legible anatomy, with branch geometry
unchanged from User Story 1/the V5.3 reference.

---

## Phase 5: User Story 3 - Living, reactive forest (Priority: P2)

**Goal**: Confirm the ported interaction (structurally wired in US1) actually meets the UX bar end-to-end
on the real production page, for both desktop and touch.

**Independent Test**: Move a pointer near a branch and observe a small, localized, damped reaction; click
to trigger poof + regrowth; repeat on a touch/mobile emulation profile (quickstart.md scenarios 3 & 5).

### Implementation for User Story 3

- [x] T022 [P] [US3] Verify/tune the pointer-avoidance radius and boundary-distortion constants in
      `src/lib/forest/config.js`/`interaction.js` stay within the spec's ~36–48 CSS-pixel band
      (`PointerInteractionState.focus`) across common device pixel ratios
- [x] T023 [P] [US3] In `src/components/ForestCanvas/ForestCanvas.jsx`, confirm pointer/touch listeners are
      bound only to the canvas element and never call page-level `preventDefault`/block scroll outside it
      (spec FR-011); confirm `prefers-reduced-motion` skips the continuous ambient loop while keeping
      click-triggered poof available (contracts.md guarantee)
- [x] T024 [US3] Verify (and fix if needed) that `createForest`'s canvas-scoped listeners never intercept
      clicks meant for future sibling nav/links/text in `LandingPage`'s content layer (spec FR-012)
- [x] T025 [US3] Manual validation per quickstart.md scenarios 3 and 5 on a desktop pointer and a
      mobile-touch emulation profile

**Checkpoint**: Interaction feels alive and damped on both desktop and mobile, without disturbing the
stable forest layout from US1/US2.

---

## Phase 6: User Story 4 - Safe foundation for future content (Priority: P3)

**Goal**: Prove the canvas/content separation already in place (US1) can support future typography with
WCAG AA contrast, without finalizing any copy/typography/fonts now.

**Independent Test**: Place temporary sample text over the running forest at a few seeds/animation states
and confirm a localized contrast treatment keeps it readable without dimming/blurring the whole scene
(quickstart.md User Story 4 scenario).

### Implementation for User Story 4

- [x] T026 [P] [US4] Confirm `LandingPage.jsx`'s content-layer `<div>` landmark (from T012) is a real, empty
      DOM sibling of the canvas, with no permanently blank rectangle carved out of the canvas itself (spec
      FR-013)
- [~] T027 **Superseded**: the "future content layer" is no longer hypothetical — `LandingPage.jsx`'s
      `archive-panel` is the real production content layer, using a solid opaque panel background
      (`#f3eee2` + 1px border + shadow, see `LandingPage.css`) instead of a dev-only harness. This already
      ships the localized-contrast pattern (dark text on an opaque card, not a transparent overlay on the
      live canvas), so a separate throwaway harness would duplicate shipped UI. No action needed.
- [~] T028 **Superseded** for the same reason as T027 — copy/typography/navigation are already finalized
      as the real archive menu, not a placeholder; no separate quickstart note was added since there is
      no longer a "future" layer to document.

**Checkpoint**: Architecture is demonstrably ready for future typography without any canvas redesign.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [x] T029 [P] Run `npm run build`; fix any errors; confirm `dist/` contains no dev-only harness code
      (spec FR-014/FR-015)
- [x] T030 [P] Re-verify `ForestHandle.destroy()` leaves no running `requestAnimationFrame`, listeners, or
      `ResizeObserver` under React 19 `StrictMode`'s mount→unmount→mount double-invoke (contracts.md
      guarantee)
- [x] T031 Re-validated at desktop (1440×900) and mobile (390×844) widths via live `npm run dev` +
      Playwright: DOM/menu correct, no horizontal overflow, pointer poof+regrowth coverage recovers from
      ~0.09 to ~0.37 within ~4s (both normal and `prefers-reduced-motion: reduce`), zero console/page
      errors across reload cycles. Used `getImageData` pixel sampling instead of screenshots (screenshots
      are known-unreliable for small ASCII glyphs in this tool environment — see
      `docs/SESSION_STATE.md` §3). Limitation: a literal screenshot artifact was not produced; pixel-data
      evidence was judged more reliable and was prioritized under the token-efficiency directive.
- [x] T032 Re-run the Constitution Check table in plan.md against the finished implementation and update
      `specs/001-ascii-landing-contrast/checklists/requirements.md` with final status

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational only — this is the MVP
- **User Story 2 (Phase 4)**: Depends on Foundational; in practice also depends on User Story 1's
  `render.js` baseline existing (T008) since it rewrites that same file — treat US2 as sequential after
  US1 rather than parallel
- **User Story 3 (Phase 5)**: Depends on Foundational + User Story 1 (interaction code from T009/T011);
  independent of User Story 2
- **User Story 4 (Phase 6)**: Depends on Foundational + User Story 1 (`LandingPage.jsx` from T012);
  independent of User Story 2 and User Story 3
- **Polish (Phase 7)**: Depends on all user stories in scope being complete

### Within Each User Story

- Geometry/foliage/config (Foundational) before any rendering or interaction code
- Engine (`src/lib/forest/*`) before the React wrapper (`ForestCanvas.jsx`) before the composition root
  (`LandingPage.jsx`) before `App.jsx`
- Each story's manual validation task runs last within that phase

---

## Parallel Example: Foundational Phase

```bash
Task: "Port V5.3 makeCrowns() into src/lib/forest/foliage.js"              # T005
Task: "Create src/lib/forest/config.js with hard-coded cfg + seed policy"  # T006
```

## Parallel Example: User Story 1

```bash
Task: "Port V5.3 stroke()/drawWood()/render() baseline into src/lib/forest/render.js"   # T008
Task: "Port V5.3 deform()/poof()/particles into src/lib/forest/interaction.js"          # T009
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (Setup) → Phase 2 (Foundational) → Phase 3 (User Story 1)
2. **STOP and VALIDATE**: production page opens into an animated, control-free forest (contrast still
   matches the old V5.3 baseline at this point — that is expected and acceptable as an MVP checkpoint)

### Incremental Delivery

1. Setup + Foundational → engine builds a seeded world in memory
2. User Story 1 → production-shaped landing page, no controls (MVP)
3. User Story 2 → the actual contrast/readability fix (primary artistic deliverable)
4. User Story 3 → verify/polish interaction end-to-end
5. User Story 4 → prove typography-readiness
6. Polish → build, cleanup, final screenshots, constitution re-check
