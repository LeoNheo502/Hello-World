# Phase 0 Research: V5.3 Contrast Refinement

## R1 — Why trunks/branches blend into foliage in the V5.3 reference

**Decision**: Fix this purely in the glyph-selection/compositing step of `render()`, not in branch
geometry or stroke widths.

**Analysis of the actual V5.3 code** (`ascii-forest-v5.3-reference.html`):

1. **Hard, absolute coverage cutoff picks bark vs. foliage per glyph cell.** Each ASCII cell is one
   glyph, chosen from a 2×2 supersample of the wood raster (`wd`, wood coverage 0–1) and the leaf grid
   (`ld`). The branch-vs-foliage decision is `if (shaded && wd > .10) { bark } else { leaf }` — an
   **absolute** threshold that ignores how much foliage is competing in the same cell. A fine terminal
   twig (stroke width can be `~0.36px`) very often supersamples to `wd < .10` wherever it crosses dense
   foliage, so it is rendered as 100% foliage color with no visual trace of the branch passing through.
   Thick trunks clear the threshold easily; it is specifically the **fine branches** (an explicit
   requirement) that disappear.
2. **Palette luminance ranges overlap.** `bark = ['#100e09','#211b12','#35291b','#51432c']` and
   `leaves = ['#34573c','#234b30','#153b24','#0c2c1b','#061d12']` were tuned together, but the darkest
   leaf stop (`#061d12`) and the darkest bark stops (`#100e09`/`#211b12`) sit at almost the same
   perceptual lightness. In a deep-shadow foliage pocket next to a mid-tone branch, both the glyph color
   and the ASCII ink-density formula can converge, leaving no usable differentiating signal.
3. **Ink-density formula can under-weight thin branches.** `density = clamp(Math.pow(wd, .53) * (1 -
   .17*luminance), .18, 1)` raises very small `wd` values significantly (power `< 1`), which helps, but
   it is not paired with (1) or (2), so a correctly-chosen glyph can still be too close in color to its
   surroundings to read as "branch."

**Chosen remediation** (rendering-only, geometry untouched):

- Replace the absolute `wd > .10` cutoff with a **relative, branch-favoring compositing rule**: a cell
  renders as bark whenever its wood coverage is non-trivial *and* competitive with local leaf coverage
  (not just above a flat constant), so thin twigs crossing dense foliage still win their cell. This
  changes *which glyph is drawn*, never the underlying stroke geometry.
- Widen and re-separate the two luminance ramps so the darkest foliage shadow stays clearly darker-but-
  distinguishable from, and the brightest bark highlight stays clearly brighter than, anything the other
  material produces under the shared light direction — verified by comparing rendered RGB luminance, not
  by eye alone.
- Keep a minimum ink floor specifically for bark glyphs so thin twigs never fall back to the lightest
  (near-invisible) character in the ramp.

**Alternatives considered**:

- *Increase branch stroke width* — rejected: explicitly forbidden by the mission/spec (FR-002/FR-005;
  "DO NOT increase branch thickness as a shortcut for visibility").
- *Draw an outline/halo around branch glyphs* — rejected: spec explicitly disallows artificial outlines
  and blank halos.
- *Globally darken foliage / lighten bark* — rejected: risks the "washed-out" or "uniformly dark foliage"
  failure modes the spec also forbids; the fix must be local contrast, not a global levels shift.

## R2 — Directional lighting consistency between bark and foliage

**Decision**: Reuse a single light-direction vector for both the bark luminance sampling (already derived
from the wood raster's own gradient fill direction) and the foliage per-pixel dome-light model, so shading
reads as one coherent scene light rather than two independently-lit layers.

**Rationale**: The V5.3 reference already derives bark luminance from a gradient baked into the wood
raster (`stroke()`'s `createLinearGradient`) and foliage tone from `c.tone`/noise terms with no shared
light vector. Tying both to one direction is additive (new computation only) and keeps V5.3 anatomy intact.

**Alternatives considered**: Per-branch random lighting (rejected — spec requires a single coherent
direction); recomputing bark shading from scratch with a normal-map (rejected — unnecessary complexity for
an ASCII medium, YAGNI).

## R3 — Removing the playground without disturbing anatomy

**Decision**: Port V5.3's `makeLayout`/`makeWood`/`makeCrowns`/`makeLeaves`/interaction functions verbatim
(renamed to module exports) into `src/lib/forest/`, with only the `render()` function rewritten. A thin
`ForestCanvas` React component owns the `<canvas>` ref, `ResizeObserver`, pointer/touch listeners, and
`prefers-reduced-motion`, and calls into the library; it renders no UI of its own.

**Alternatives considered**: Keep forest logic inline in `App.jsx` (rejected — violates the approved
architecture and Principle V, makes a future dev-only diagnostic view impossible to exclude cleanly from
the production bundle); introduce a state-management library for the engine (rejected — unnecessary, the
engine is a self-contained imperative Canvas2D loop, not React state).

## R4 — Production seed policy mechanics

**Decision**: Generate the world seed with `crypto.getRandomValues` once per `ForestCanvas` mount (i.e.
once per page load), independent from the fixed `140795362` constant used only by local/dev visual
regression checks.

**Rationale**: Matches the resolved spec Clarification; keeps determinism *within* a single page view
(same seed feeds every substream for that view's lifetime) while giving each visit a fresh forest.

**Alternatives considered**: User-visible seed in the URL (rejected — spec forbids exposing seed to the
end user); seed derived from the date (considered in clarification, not selected).
