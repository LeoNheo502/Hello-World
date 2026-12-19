import { TAU, mix, clamp, smooth, hash, rng } from './random'
import { LIGHT_DIR } from './config'
import { leafShade } from './render'

export function buildCrowns(state) {
  const { trees, organic, season } = state
  const r = state.stream('canopy', season)
  const v = (a, b) => mix(a, b, r())

  for (const t of trees) {
    t.crowns = []
    for (const q of t.targets) {
      const rad = q.r * v(0.9, 1.12)
      const angle = q.angle + v(-0.4, 0.4)
      const c = {
        x: q.x,
        y: q.y,
        r: rad,
        ratio: q.ratio,
        cos: Math.cos(angle),
        sin: Math.sin(angle),
        phase: q.phase + v(-1, 1),
        tone: q.tone,
        birth: q.birth,
        order: r(),
        owner: t.id,
        lobes: [],
      }
      const count = Math.round(v(4, 8))
      const base = v(0, TAU)
      for (let i = 0; i < count; i++) {
        const a = base + (i / count) * TAU + v(-0.5, 0.5)
        const d = rad * v(0.22, 0.56) * mix(0.35, 1, organic)
        c.lobes.push({ x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d, r: rad * v(0.45, 0.73), phase: v(0, TAU) })
      }
      t.crowns.push(c)
    }
  }
}

export function crownField(organic, c, x, y) {
  const dx = x - c.x
  const dy = y - c.y
  if (Math.abs(dx) > c.r * 2 || Math.abs(dy) > c.r * 2) return -1e5
  const { cos: ca, sin: sa } = c
  const u = dx * ca + dy * sa
  const z = (-dx * sa + dy * ca) / c.ratio
  const a = Math.atan2(z, u)
  const shape = 1 + organic * (0.13 * Math.sin(a * 3 + c.phase) + 0.075 * Math.cos(a * 5 - c.phase) + 0.045 * Math.sin(a * 8 + c.phase))
  let d = c.r * 0.78 * shape - Math.hypot(u, z)
  const blend = c.r * 0.18 * organic
  for (const l of c.lobes) {
    const lx = x - l.x
    const ly = y - l.y
    const theta = Math.atan2(ly, lx)
    const field = l.r * (1 + organic * 0.13 * Math.sin(theta * 5 + l.phase)) - Math.hypot(lx, ly)
    const h = Math.max(0, blend - Math.abs(field - d)) / Math.max(0.001, blend)
    d = Math.max(d, field) + h * h * blend * 0.25
  }
  return d
}

function domeLight(c, x, y) {
  const dx = x - c.x
  const dy = y - c.y
  const broad = clamp(0.5 + 0.68 * (dx * LIGHT_DIR.x + dy * LIGHT_DIR.y) / Math.max(1, c.r), 0, 1)
  let weight = 0.22
  let sum = broad * weight
  for (const l of c.lobes) {
    const lx = x - l.x
    const ly = y - l.y
    const radius = Math.max(1, l.r)
    const d = Math.hypot(lx, ly) / radius
    const w = Math.pow(Math.max(0, 1 - d / 1.38), 2)
    if (!w) continue
    const local = clamp(0.5 + 0.85 * (lx * LIGHT_DIR.x + ly * LIGHT_DIR.y) / radius, 0, 1)
    sum += local * w
    weight += w
  }
  return clamp(0.42 * broad + 0.58 * sum / weight, 0, 1)
}

export function buildLeaves(state) {
  const { cols, rows, cfg, S, CW, CH, organic, season, world, noise, trees } = state
  if (!cols) return

  buildCrowns(state)

  const cells = []
  const owners = new Int16Array(cols * rows)
  owners.fill(-1)

  const spacing = S * cfg.spacing
  const gapWidth = Math.max(2.2, cfg.gap * 0.72)

  const blend = spacing * 0.18 * organic
  const prefix = `${world}/cell/${season}/`
  for (let row = 0; row < rows; row++) {
    const y = row * CH + CH / 2
    // Skip crowns outside this scanline without changing the tie order.
    const active = trees.map(t => t.crowns.filter(c => Math.abs(y - c.y) <= 2 * c.r))
    for (let col = 0; col < cols; col++) {
      const index = row * cols + col
      const x = col * CW + CW / 2
      let best = -1e5
      let second = -1e5
      let bestCrown = null
      let innerSecond = -1e5
      let innerFirst = -1e5

      for (const crowns of active) {
        let f = -1e5
        let ff = -1e5
        let c0 = null
        for (const c of crowns) {
          const d = crownField(organic, c, x, y)
          if (d > f) {
            ff = f
            f = d
            c0 = c
          } else if (d > ff) ff = d
        }
        const h = Math.max(0, blend - Math.abs(f - ff)) / Math.max(0.001, blend)
        const combined = f + h * h * blend * 0.25
        if (combined > best) {
          second = best
          best = combined
          bestCrown = c0
          innerSecond = ff
          innerFirst = f
        } else if (combined > second) second = combined
      }

      if (!bestCrown || best < 0) continue

      const ripple = Math.sin(x / (S * 0.028) + noise[2]) * Math.cos(y / (S * 0.035) + noise[3])
      const detail = Math.sin(x * 0.23 + y * 0.11 + noise[4]) * Math.cos(y * 0.26 - x * 0.09 + noise[5])
      const gap = gapWidth * (1 + organic * (0.43 * ripple + 0.2 * detail))
      if (second > -gap && best - second < gap) continue

      const c = bestCrown
      owners[index] = c.owner

      const edge = smooth(0, spacing * 0.28, best)
      const shy = second > -gap ? smooth(gap, gap + spacing * 0.2, best - second) : 1
      const seam = smooth(0, spacing * 0.16, Math.abs(innerFirst - innerSecond))
      const localGap = Math.sin(x / (S * 0.044) + noise[6]) * Math.cos(y / (S * 0.031) + c.phase)
      const mini = 1 - organic * 0.7 * (1 - seam) * smooth(0.15, 0.88, localGap)
      const prob = cfg.density * mix(0.61, 1, edge) * mix(0.73, 1, shy) * mini
      const rr = rng(hash(prefix + index))
      if (rr() > prob) continue

      const distance = Math.hypot(x - c.x, y - c.y) / c.r
      const depth = mix(1, 0.61, smooth(0.12, 1.4, distance))
      const texture = 0.78 + 0.16 * Math.sin(x * 0.085 + c.phase) * Math.cos(y * 0.091 - c.phase) + 0.16 * detail
      const tone = clamp(
        texture * c.tone * depth * mix(0.39, 1, edge) * mix(0.55, 1, shy) * mix(0.72, 1, mini) + (rr() - 0.5) * 0.21,
        0.08,
        0.99,
      )

      const light = domeLight(c, x, y)
      // Preserve the Float32 rounding of the previous lighting buffers.
      const band = leafShade(Math.fround(tone), Math.fround(light), Math.fround(seam))
      cells.push({
        x, y, index, tree: c.owner, tone, light, seam, band, phase: c.phase,
        birth: c.birth + rr() * 0.6,
        order: c.order * 0.72 + rr() * 0.28,
      })
    }
  }

  state.cells = cells
  state.owners = owners
  state.leaves = new Array(cols * rows)
}
