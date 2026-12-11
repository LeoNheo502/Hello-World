# Feature Specification: Interactive ASCII Portfolio Landing Page — V5.3 Contrast Refinement

**Feature Branch**: `001-ascii-landing-contrast`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "Replace the previous procedural-forest playground implementation with a
minimal, immersive, fullscreen, animated, interactive ASCII-forest portfolio landing page. V5.3 branch
anatomy is authoritative and must not be redesigned. The main task is improving bark/foliage contrast and
visual readability. No playground controls may appear in production. The architecture must separate the
generation engine from any lab UI and prepare for a future HTML typography layer."

**Amendment (2026-12-11) — Product direction update**: This repository is no longer a personal portfolio.
It is now a React learning archive for course Ứng dụng Web (MĐ501274), deployed to GitHub Pages, with
routes `#/` (archive landing), `#/bt3`, `#/bt4`. The ASCII forest requirements below (V5.3 anatomy
authority, production-only interface, contrast-by-rendering, deterministic seed, interaction preservation)
remain valid and apply to the forest as a **decorative background layer** behind the real archive menu on
`#/`, rather than as a standalone fullscreen page with no other content. "No playground controls" still
applies to forest-generation UI; it does not forbid the legitimate archive navigation/menu. Any acceptance
criterion below that assumed the forest page has no other visible content should be read as "no forest
_generation_ controls," not "no HTML content at all." Exercise functionality (BT3, BT4) is governed
separately by Constitution Principle VI and is out of scope for this forest-contrast feature.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Immersive first impression (Priority: P1)

A first-time visitor opens the portfolio URL and is immediately greeted by a fullscreen, animated ASCII
forest growing in front of them — no loading screen full of dials, no visible configuration panel, no
counters or labels. It reads as a living artwork, not a tool.

**Why this priority**: This is the entire premise of the landing page. If any lab/playground control is
visible, the product fails regardless of how good the forest looks.

**Independent Test**: Load the production build in a browser at common desktop and mobile widths; confirm
the forest renders and grows automatically and that no slider, button, input, counter, or label other than
the forest itself is present anywhere on the page.

**Acceptance Scenarios**:

1. **Given** a visitor opens the landing page for the first time, **When** the page finishes loading,
   **Then** a fullscreen ASCII forest is visible and animating within a couple of seconds, with no
   configuration UI anywhere on screen.
2. **Given** the production build, **When** the DOM is inspected, **Then** no element for seed input,
   organic-morphology slider, random-world button, replay-growth button, foliage-toggle button, central-tree
   toggle, shading-comparison button, coverage/tree counters, version label, or feedback textarea exists.

---

### User Story 2 - Reading the trees from a distance (Priority: P1)

A visitor looking at the page — without zooming in or reading documentation — can tell where one tree ends
and another begins, and can follow a trunk up into its branches and tell the branches apart from the leafy
canopy around them.

**Why this priority**: This is the visitor's stated primary complaint about the V5.3 baseline: trunks and
branches currently blend into the foliage. Without this, the forest reads as a green smear instead of a
forest of distinct trees.

**Independent Test**: Render the forest at a fixed reference seed/viewport, capture a screenshot, and verify
(by visual inspection, and optionally by sampling rendered glyph colors) that bark glyphs are consistently
darker/higher-contrast than neighboring foliage glyphs, and that gaps between crowns are visible.

**Acceptance Scenarios**:

1. **Given** the forest fully grown at the reference seed, **When** viewed at normal screen size, **Then**
   at least 3 separate trees and the negative space between their crowns are identifiable without zooming in.
2. **Given** a single tree fully grown, **When** its trunk is visually traced upward, **Then** the trunk and
   its major and fine branches remain visually distinguishable from the surrounding foliage all the way to
   the branch tips.
3. **Given** a foliage mass belonging to one branch, **When** viewed closely, **Then** highlight, midtone,
   and shadow variation is visible within that single mass (not only as a difference between separate
   trees).

---

### User Story 3 - Living, reactive forest (Priority: P2)

A visitor moves the pointer across the scene and sees it respond — branches sway slightly near the pointer,
leaves gently part around it — and clicking anywhere makes a puff of leaves scatter and regrow, without the
forest's overall layout jumping around or breaking.

**Why this priority**: This is what makes the page feel alive rather than a static illustration, but it is
secondary to the forest being visible and readable in the first place.

**Independent Test**: Move a simulated pointer near a branch and confirm a small, localized, damped reaction;
click and confirm a leaf-poof/regrowth cycle completes while tree positions remain unchanged.

**Acceptance Scenarios**:

1. **Given** the pointer rests near a branch, **When** it moves closer than approximately 36–48 CSS pixels,
   **Then** nearby leaves move subtly away from the pointer and the touched branch wiggles briefly, then
   settles.
2. **Given** the forest is fully grown, **When** the visitor clicks anywhere, **Then** nearby leaves
   scatter as falling particles and regrow within a few seconds, and no tree moves to a new position.
3. **Given** a touch-only mobile device, **When** the visitor taps and drags, **Then** the same pointer
   behaviors occur without blocking normal page scrolling elsewhere.

---

### User Story 4 - Safe foundation for future content (Priority: P3)

The person maintaining the site can later drop in a name, a short introduction, and navigation links as
plain HTML on top of the forest, and that text stays readable and selectable without the forest needing to
be redesigned.

**Why this priority**: Explicitly out of scope for copy/typography decisions in this feature, but the
rendering architecture must not make this harder later.

**Independent Test**: Place a temporary text overlay over the running forest at a few different seeds/animation
states and confirm a localized contrast treatment can keep it readable without dimming or blurring the whole
scene.

**Acceptance Scenarios**:

1. **Given** the forest canvas and a separate HTML content layer, **When** inspected, **Then** no text is
   baked into the canvas raster and the HTML layer can be edited independently of the generation engine.
2. **Given** a future headline placed over the forest, **When** a localized contrast treatment is applied
   behind just that text, **Then** the rest of the forest remains fully visible and undimmed.

### Edge Cases

- What happens on extremely narrow (mobile) or extremely wide (ultrawide) viewports? The forest must
  re-layout and remain readable without breaking crown separation or performance.
- What happens if the visitor has `prefers-reduced-motion` enabled? Animation must be respectfully reduced
  rather than ignored.
- What happens when the visitor interacts with future navigation links/buttons placed over the forest? That
  interaction must not trigger a leaf poof or branch wiggle meant for the canvas.
- What happens on rapid window resize or orientation change? The forest must rebuild cleanly without visual
  artifacts, leftover frames, or crashes.
- What happens when a visitor rapidly clicks multiple times? Particle counts and regrowth timers must stay
  bounded and not degrade performance.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The production landing page MUST render a fullscreen animated ASCII forest immediately on
  load, with no visible configuration control, debug panel, counter, or version label.
- **FR-002**: The forest's tree/branch anatomy (layout, recursive branch growth, curvature, subdivision,
  angles, length relationships, thickness/tapering, seeded generation) MUST remain behaviorally equivalent
  to the V5.3 reference implementation for a matching seed, viewport, and configuration. No alternative
  branch-generation algorithm and no central radial tree may be introduced.
- **FR-003**: All procedural randomness MUST derive from one internal world seed via independent
  deterministic substreams, so changing one subsystem's tuning does not alter unrelated subsystems' output.
- **FR-004**: Organic morphology and all other tuning ranges MUST be internal, curated configuration values
  (organic morphology defaulting to 0.85), never exposed as end-user-facing controls in production.
- **FR-005**: Rendering MUST make trunks, major branches, fine branches, foliage masses, smaller foliage
  clusters, and the negative space between crowns visually distinguishable at normal screen size, achieved
  through palette, directional shading, glyph/luminance mapping, and draw order — not through increased
  branch thickness, outlines, or blank halos.
- **FR-006**: Bark rendering MUST use near-black and deep-brown tones with directional shading that produces
  coherent highlights, midtones, and shadows along a branch.
- **FR-007**: Foliage rendering MUST use a forest-green palette with meaningful highlight/midtone/core-shadow/
  deep-shadow variation within a single foliage mass, lit from a direction consistent with the bark shading,
  and must avoid washed-out colors, per-character random color noise, and uniformly dark foliage that hides
  branches.
- **FR-008**: The background MUST use a warm beige tone (starting from `#F3EEE2`, refinable only as needed
  for contrast/typography) with clean, uncluttered negative space.
- **FR-009**: Crown shyness MUST preserve organically readable gaps: macro gaps between different trees MUST
  remain visually distinguishable from the smaller internal gaps between one tree's own foliage clusters,
  without becoming wide corridors, angular geometric partitions, or repeating spiderweb-like patterns.
- **FR-010**: Pointer interaction MUST preserve: anchored tree roots; gentle pointer tracking; localized,
  damped branch wiggle on contact; leaf avoidance within an approximately 36–48 CSS-pixel radius with subtle
  boundary distortion; click-triggered leaf poof with gravity-driven particles and natural regrowth; and a
  stable overall forest layout throughout.
- **FR-011**: Interaction MUST work with desktop mouse and mobile touch, MUST NOT globally disable normal
  page scrolling, and MUST respect the visitor's `prefers-reduced-motion` setting.
- **FR-012**: Interactions with future navigation elements, links, buttons, and text selection MUST NOT
  trigger the canvas's leaf-poof or wiggle behavior.
- **FR-013**: The decorative canvas and the future semantic HTML content layer MUST be architecturally
  separate: the canvas MUST NOT bake typography into its rendered output, and the architecture MUST support
  a localized contrast treatment behind future foreground text capable of reaching WCAG AA contrast (4.5:1
  normal text, 3:1 large text) without dimming or blurring the whole scene.
- **FR-014**: Any debugging or diagnostic view (e.g., branch-only view, silhouette view) MAY exist only in a
  development-only path and MUST NOT be reachable from the production landing page.
- **FR-015**: The production build (`npm run build`) MUST succeed, and the deployed landing page MUST not
  break any unrelated existing repository functionality.

### Key Entities

- **World Seed**: The single deterministic value from which the entire forest (layout, anatomy, foliage,
  shading variation) is derived.
- **Tree**: A generated entity with a root (ground contact point), a site (canopy center), its branch
  structure, and its foliage/crown clusters.
- **Branch**: A tapered, curved segment of a tree's woody structure with a position, width profile, growth
  timing, and a depth in the recursive branch hierarchy.
- **Foliage Cluster**: A leafy mass associated with one branch, carrying its own tonal/shading variation and
  sub-lobe detail.
- **Pointer Interaction State**: Transient, non-persistent focus/track state used to deform branches and
  displace leaves near the pointer without altering the underlying world layout.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time visitor can identify at least 3 visually separate trees within 2 seconds of the
  page finishing load, without instructions.
- **SC-002**: For at least 90% of fully-grown trees at the reference seed, a trunk can be visually traced
  into its fine branches against the surrounding foliage without ambiguity, when viewed at normal screen
  size.
- **SC-003**: Zero configuration controls, numeric readouts, or version labels are present anywhere on the
  production landing page (manual DOM/visual audit, 0 found).
- **SC-004**: Reproducing the same seed and viewport twice (e.g., reload) produces the same forest layout
  every time.
- **SC-005**: Moving the pointer near a branch produces a visible, localized reaction within roughly 48
  pixels without visibly displacing unrelated trees elsewhere on screen.
- **SC-006**: A click produces a leaf poof that visibly regrows within about 5 seconds while every tree
  stays in its original position.
- **SC-007**: The production build completes with zero errors, and the landing page renders correctly on
  both a representative desktop width and a representative mobile width.

## Assumptions

- The V5.3 reference implementation (`ascii-forest-v5.3-reference.html`) is treated as immutable ground
  truth for anatomy; only its rendering/shading/compositing layer is refactored, not its generation math.
- Organic morphology stays fixed at the V5.3 default (0.85) as an internal constant for this feature; it is
  not re-exposed as a control.
- Seed `140795362` is used as the fixed regression/reference seed for before/after visual comparison during
  development. In production, a new random world seed is generated internally on each page load (see
  Clarifications); no seed is ever exposed to or entered by the end user.
- Final portfolio copy, typography system, font choice, and navigation design are explicitly out of scope;
  this feature only prepares the architecture (canvas/content separation) for them.
- Existing React 19 + Vite 7 + GitHub Pages setup (including the Vite `base` path) is reused as-is.

## Clarifications

### Session 2026-12-07

- Q: What world-seed policy should the production landing page use? → A: A new random seed is generated
  internally on every page load (no user input, no visible seed); the fixed seed `140795362` remains a
  development/regression-testing constant only, not the production default.
