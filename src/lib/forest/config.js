// src/lib/forest/config.js
//
// Hard-coded, curated configuration ranges — ported verbatim from the V5.3
// reference's config() function. "Organic morphology" and all tuning ranges
// are internal constants here; none of this is exposed as an end-user
// control in production (Constitution Principle II/III).

import { mix, TAU } from './random'

export const DEFAULT_ORGANIC = 0.85

/** Fixed reference seed, used only by the dev regression/comparison harness. */
export const REFERENCE_SEED = '140795362'

/**
 * Single coherent light direction (screen space, upper-left) shared by bark
 * luminance sampling and foliage highlight/shadow banding — see
 * research.md R2 ("directional lighting consistent with bark shading").
 */
const LIGHT_RAW = { x: -0.55, y: -0.82 }
const LIGHT_LEN = Math.hypot(LIGHT_RAW.x, LIGHT_RAW.y)
export const LIGHT_DIR = { x: LIGHT_RAW.x / LIGHT_LEN, y: LIGHT_RAW.y / LIGHT_LEN }

/**
 * Builds the per-world `cfg` tuning object and the small phase-noise table,
 * exactly like V5.3's config(): cfg = {...}; noise = [...].
 */
export function createConfig(stream) {
  const r = stream('config')
  const v = (a, b) => mix(a, b, r())

  const cfg = {
    treeCount: Math.round(v(6, 9)),
    round: v(0.78, 0.96),
    density: v(0.86, 0.98),
    spacing: v(0.1, 0.145),
    size: v(0.075, 0.11),
    variation: v(0.55, 0.85),
    gap: v(4, 8),
    miniGap: v(1, 3),
    depth: Math.round(v(4, 6)),
    curve: v(0.37, 0.6),
    thickness: v(0.52, 0.75),
    cursor: v(62, 86),
    travel: v(10, 17),
    track: v(0.16, 0.32),
    wiggle: v(4, 8),
    woodBend: v(1.5, 3.5),
    cursorOrganic: v(0.56, 0.8),
    lobes: Math.round(v(4, 7)),
  }
  cfg.smallCursor = mix(36, 48, (cfg.cursor - 62) / 24)

  const noise = Array.from({ length: 12 }, () => r() * TAU)

  return { cfg, noise }
}
