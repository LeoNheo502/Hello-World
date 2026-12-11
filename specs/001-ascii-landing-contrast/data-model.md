# Phase 1 Data Model: V5.3 Contrast Refinement

These are in-memory JavaScript object shapes used by `src/lib/forest/`, not persisted storage.

## WorldSeed

| Field | Type | Notes |
|---|---|---|
| `seed` | `string \| number` | Production: random per mount (crypto RNG). Dev/regression: `"140795362"`. |
| `world` | `number` (uint32) | `hash(seed)` — base for every substream. |
| `stream(key, n=0)` | `() => number` | `rng(hash(world + '/' + key + '/' + n))`; independent deterministic substream per subsystem (`layout`, `wood/<treeId>`, `canopy`, `cell`, `particles`, ...), unchanged from V5.3. |

## Tree

| Field | Type | Notes |
|---|---|---|
| `id` | `number` | Index in generation order. |
| `root` | `{x, y}` | Ground contact point (off-screen), anchored — never moves during interaction. |
| `site` | `{x, y}` | Canopy center used as the growth target. |
| `phase`, `weight`, `aspect`, `angle` | `number` | V5.3 per-tree shape parameters (unchanged). |
| `branches` | `Branch[]` | Populated by `makeWood()`. |
| `targets` | `{x,y,r,phase,ratio,angle,tone,birth}[]` | Foliage attraction points from `makeLayout()`. |
| `crowns` | `FoliageCluster[]` | Populated by `makeCrowns()`. |
| `hit`, `hitAge`, `contact`, `normal` | interaction state | Transient; see `PointerInteractionState`. |

Relationship: one `Tree` owns many `Branch` and many `FoliageCluster`; `FoliageCluster`s are generated
from the same `targets` that seeded the tree's branch growth, preserving the "foliage follows its branch"
requirement (FR-005 readability, Acceptance Scenario US2.3).

## Branch

| Field | Type | Notes |
|---|---|---|
| `points` | `{x,y}[11]` | Sampled curve points (unchanged V5.3 math: 10 segments). |
| `width`, `tipWidth` | `number` | From `S * (0.017 + cfg.thickness * 0.030) * v(0.8, 1.18)`, tapering to `tipWidth` — **verbatim**, never edited by this feature. |
| `start`, `duration` | `number` | Growth-animation timing (age-based reveal). |
| `depth` | `number` | Recursion depth, used only for subdivision bookkeeping — not rendering priority. |

## FoliageCluster

| Field | Type | Notes |
|---|---|---|
| `x`, `y`, `r`, `ratio`, `angle`, `phase` | `number` | Position/shape (V5.3 `makeCrowns()` math, unchanged). |
| `tone` | `number` (0–1) | Base tonal seed used by the **new** shading model (R1/R2 in research.md) to derive highlight/midtone/core-shadow/deep-shadow bands. |
| `lobes` | `{x,y,r,phase}[]` | Sub-blob detail from V5.3 (unchanged). |
| `birth` | `number` | Growth/regrowth reveal timing. |

## PointerInteractionState

| Field | Type | Notes |
|---|---|---|
| `pointer` | `{x,y,active}` | Raw pointer/touch position, updated on move; not persisted across reload. |
| `focus` | `{x,y,p}` | Exponentially-smoothed pointer used for leaf avoidance (fast attack per V5.3 `f = 1-exp(-dt*12)`). |
| `track` | `{x,y,p}` | Exponentially-smoothed pointer used for branch tracking (slower, `g = 1-exp(-dt*3.5)`). |
| `down` | `{x,y,time} \| null` | Used to distinguish a click/tap (poof) from a drag. |

This state is intentionally **not** part of `Tree`/`Branch` persistent data — it only ever displaces
rendered positions at draw time (`deform()`), never mutates `root`/`site`/`targets`, which is what keeps
"tree territory boundaries stable during interaction" (spec FR-010 / Acceptance Scenario US3).

## Validation rules carried over unchanged from V5.3 (not re-derived)

- A branch point is only accepted into the curve if `owner(x,y) === tree.id` for the whole sampled curve
  (territory containment), else the bend is dampened and resampled — this is existing V5.3 anatomy and is
  out of scope to change.
- Leaf cells require `best - second >= gap` (crown-shyness separation) before being added — existing V5.3
  anatomy, unchanged.
