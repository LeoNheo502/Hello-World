// src/lib/forest/render.js
//
// NEW rendering/shading layer — this is the actual contrast-refinement
// deliverable (Constitution Principle IV: Contrast & Readability by
// Rendering, Not Geometry). Nothing here changes branch geometry, crown
// positions, or crown-shyness gap math; it only changes which glyph/color
// is chosen per ASCII cell. See specs/001-ascii-landing-contrast/research.md
// (R1, R2) for the diagnosis this implements.

import { clamp } from './random'
import { clearingOpacity } from './clearing'

const ASCII = ' .,:;+=*#%@'
export const PAPER = '#F3EEE2'

// Near-black / deep-brown bark ramp, darkest→lightest. Kept unchanged;
// wood coverage and minimum glyph ink continue to prioritize branch readability.
const BARK = ['#0a0806', '#1c140d', '#3a2a18', '#513d23']

// Warm botanical greens, bright -> deep. Highlights remain legible on paper;
// midtones and shadows carry most of the contrast. Bark palette is unchanged.
const LEAVES = ['#84995F', '#66804C', '#4C6538', '#384F2D', '#293B25']

/**
 * Relative, branch-favoring bark/foliage compositing rule (research.md R1).
 * A cell reads as bark either when its own wood coverage is non-trivial on
 * its own (a fine twig, independent of how much foliage competes), or when
 * it is competitive against the local leaf coverage.
 */
function isBarkCell(wd, ld) {
  const TWIG_FLOOR = 0.07 // was an absolute 0.10 cutoff in V5.3; thin twigs now win on their own
  const SOFT_FLOOR = 0.035
  const REL_RATIO = 0.55
  return wd > TWIG_FLOOR || (wd > SOFT_FLOOR && wd >= ld * REL_RATIO)
}

function barkColor(luminance) {
  if (luminance > 0.52) return BARK[3]
  if (luminance > 0.3) return BARK[2]
  if (luminance > 0.12) return BARK[1]
  return BARK[0]
}

/**
 * Foliage color from directional light + per-crown tone + ambient occlusion
 * at crown seams (research.md R2). `light` 1 = lit side, 0 = shadow side;
 * `seam` 1 = well inside one crown, 0 = at an internal seam between this
 * tree's own crowns (where AO should read strongest).
 */
function leafShade(tone, light, seam) {
  // Directional lighting is dominant. Texture/tone only adds a little local
  // variation; neighboring glyphs are not independently randomized in render.
  const ao = 0.19 * (1 - clamp(seam, 0, 1))
  const shade = clamp(0.53 + 1.65 * (light - 0.5) + 0.16 * (tone - 0.55) - ao, 0, 1)
  return shade >= 0.79 ? 0 : shade >= 0.61 ? 1 : shade >= 0.43 ? 2 : shade >= 0.25 ? 3 : 4
}

function leafColor(tone, light, seam) {
  return LEAVES[leafShade(tone, light, seam)]
}

function leafGlyph(density, band) {
  // Keep existing density, with slightly stronger glyph ink in shadow.
  // No new cells are generated; the canopy silhouette stays the same.
  const ink = clamp(density * (0.96 + band * 0.045), 0, 1)
  return ASCII[Math.min(10, Math.ceil(ink * 10))]
}

export function render(state) {
  const { ctx, wood, wc, W, H, CW, CH, rows, cols, leafGrid, leafTone, leafLight, leafSeam, particles, movingLeaves } = state

  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, W, H)

  const data = wood.getImageData(0, 0, wc.width, wc.height).data
  const stride = wc.width * 4
  ctx.font = `${CH - 1}px monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // Draw displaced foliage before the regular grid, keeping bark readable.
  for (const leaf of movingLeaves) {
    const alpha = clearingOpacity(state, leaf.x, leaf.y)
    if (alpha < 0.025) continue
    ctx.globalAlpha = alpha
    const ld = Math.sqrt(leaf.den)
    if (ld < 0.06) continue
    const band = leafShade(leaf.tone, leaf.light, leaf.seam)
    ctx.fillStyle = LEAVES[band]
    ctx.fillText(leafGlyph(ld, band), leaf.x, leaf.y)
  }

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col
      const alpha = state.clearingMask ? state.clearingMask[i] : 1
      if (alpha < 0.025) continue
      const k = row * 2 * stride + col * 8
      const a = data[k + 3] / 255
      const b = data[k + 7] / 255
      const c = data[k + stride + 3] / 255
      const d = data[k + stride + 7] / 255
      const wd = Math.max(a, b, c, d) * 0.55 + ((a + b + c + d) / 4) * 0.45
      const raw = leafGrid[i]
      const ld = Math.sqrt(raw)
      if (Math.max(wd, ld) < 0.06) continue

      let char
      let color
      if (isBarkCell(wd, ld)) {
        const lum = (data[k] * a + data[k + 4] * b + data[k + stride] * c + data[k + stride + 4] * d) / Math.max(0.001, a + b + c + d) / 255
        const luminance = clamp(lum, 0, 1)
        color = barkColor(luminance)
        // Minimum ink floor so thin twigs never fall back to a near-invisible glyph (T017).
        const ink = Math.max(0.42, Math.pow(wd, 0.45))
        const density = clamp(ink * (1 - 0.12 * luminance), 0.34, 1)
        char = ASCII[Math.min(10, Math.ceil(density * 10))]
      } else {
        const band = leafShade(leafTone[i], leafLight[i], leafSeam[i])
        color = LEAVES[band]
        char = leafGlyph(ld, band)
      }

      ctx.globalAlpha = alpha
      ctx.fillStyle = color
      ctx.fillText(char, col * CW + CW / 2, row * CH + CH / 2)
    }
  }

  for (const p of particles) {
    const alpha = clearingOpacity(state, p.x, p.y)
    if (alpha < 0.025) continue
    // Keep the first half of the burst readable, then fade naturally.
    const remaining = Math.max(0, 1 - p.age / p.life)
    ctx.globalAlpha = alpha * p.opacity * Math.pow(remaining, 0.65)
    ctx.font = `${Math.round(p.size)}px monospace`
    ctx.fillStyle = leafColor(p.tone, p.light, p.seam ?? 1)
    ctx.fillText(p.char, p.x, p.y)
  }
  ctx.globalAlpha = 1
}
