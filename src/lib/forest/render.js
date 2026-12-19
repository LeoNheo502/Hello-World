import { clamp } from './random'
import { clearingOpacity } from './clearing'

const ASCII = ' .,:;+=*#%@'
export const PAPER = '#F3EEE2'
const BARK = ['#0a0806', '#1c140d', '#3a2a18', '#513d23']
const LEAVES = ['#84995F', '#66804C', '#4C6538', '#384F2D', '#293B25']

// Lighting is fixed for a season. Moving leaves retain their full precision.
export function leafShade(tone, light, seam) {
  const ao = 0.19 * (1 - clamp(seam, 0, 1))
  const shade = 0.53 + 1.65 * (light - 0.5) + 0.16 * (tone - 0.55) - ao
  return shade >= 0.79 ? 0 : shade >= 0.61 ? 1 : shade >= 0.43 ? 2 : shade >= 0.25 ? 3 : 4
}

function leafInk(ctx, density, band, x, y) {
  const ink = clamp(density * (0.96 + band * 0.045), 0, 1)
  ctx.fillStyle = LEAVES[band]
  ctx.fillText(ASCII[Math.ceil(ink * 10)], x, y)
}

export function render(state) {
  const { ctx, wood, wc, W, H, CW, CH, rows, cols, leaves, particles, movingLeaves, clearingMask } = state
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, W, H)
  ctx.font = `${CH - 1}px monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  for (const leaf of movingLeaves) {
    const alpha = clearingOpacity(state, leaf.x, leaf.y)
    const density = Math.sqrt(leaf.den)
    if (alpha < 0.025 || density < 0.06) continue
    ctx.globalAlpha = alpha
    leafInk(ctx, density, leaf.band, leaf.x, leaf.y)
  }

  // Each ASCII cell samples four pixels of the branch raster.
  const data = wood.getImageData(0, 0, wc.width, wc.height).data
  const stride = wc.width * 4
  for (let row = 0; row < rows; row++) {
    const y = row * CH + CH / 2
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col
      const alpha = clearingMask ? clearingMask[i] : 1
      if (alpha < 0.025) continue
      const k = row * 2 * stride + col * 8
      const a = data[k + 3] / 255, b = data[k + 7] / 255
      const c = data[k + stride + 3] / 255, d = data[k + stride + 7] / 255
      const sum = a + b + c + d
      const wd = Math.max(a, b, c, d) * 0.55 + (sum / 4) * 0.45
      const leaf = leaves[i]
      const ld = leaf ? Math.sqrt(leaf.den) : 0
      if (Math.max(wd, ld) < 0.06) continue

      const x = col * CW + CW / 2
      ctx.globalAlpha = alpha
      if (wd > 0.07 || (wd > 0.035 && wd >= ld * 0.55)) {
        const lum = (data[k] * a + data[k + 4] * b + data[k + stride] * c + data[k + stride + 4] * d) / sum / 255
        const ink = Math.max(0.42, wd ** 0.45)
        const density = clamp(ink * (1 - 0.12 * lum), 0.34, 1)
        ctx.fillStyle = BARK[lum > 0.52 ? 3 : lum > 0.3 ? 2 : lum > 0.12 ? 1 : 0]
        ctx.fillText(ASCII[Math.ceil(density * 10)], x, y)
      } else {
        leafInk(ctx, ld, leaf.band, x, y)
      }
    }
  }

  for (const p of particles) {
    const alpha = clearingOpacity(state, p.x, p.y)
    if (alpha < 0.025) continue
    ctx.globalAlpha = alpha * p.opacity * Math.max(0, 1 - p.age / p.life) ** 0.65
    ctx.font = `${Math.round(p.size)}px monospace`
    ctx.fillStyle = LEAVES[p.band]
    ctx.fillText(p.char, p.x, p.y)
  }
  ctx.globalAlpha = 1
}
