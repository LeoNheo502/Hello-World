// src/lib/forest/geometry.js
//
// V5.3 tree anatomy — ported verbatim (Constitution Principle I: V5.3
// Anatomy Authority). This is score()/owner()/makeLayout()/makeWood() from
// ascii-forest-v5.3-reference.html, renamed to operate on a `state` object
// instead of closure-scoped module variables, with NO formula changes:
// branch curvature, subdivision, angles, length relationships, and the
// thickness/tapering formula (`S * (0.017 + cfg.thickness * 0.030) *
// v(0.8, 1.18)`) are byte-for-byte equivalent to the reference.

import { TAU, mix, dist, lerp } from './random'

/** Territory "distance" of tree t at (x,y) — lower wins. Same math as V5.3 score(). */
export function score(state, t, x, y) {
  const { organic, S } = state
  const dx = x - t.site.x
  const dy = y - t.site.y
  const a = Math.atan2(dy, dx)
  return (
    Math.hypot(dx / t.aspect, dy) / t.weight +
    organic *
      S *
      (0.033 * Math.sin(a * 3 + t.phase) +
        0.018 * Math.cos(a * 5 - t.phase) +
        0.018 * Math.sin(x / (S * 0.13) + y / (S * 0.11) + t.phase))
  )
}

/** Nearest-tree ownership test (Voronoi-like territory), same as V5.3 owner(). */
export function owner(state, x, y) {
  let best = Infinity
  let id = 0
  for (const t of state.trees) {
    const s = score(state, t, x, y)
    if (s < best) {
      best = s
      id = t.id
    }
  }
  return id
}

/** Places tree roots/sites and scatters foliage-attraction targets. Same as V5.3 makeLayout(). */
export function buildLayout(state) {
  const { cfg, W, H, S, noise } = state
  const r = state.stream('layout')
  const v = (a, b) => mix(a, b, r())
  const trees = []
  const targets = []

  const count = cfg.treeCount
  const offset = v(0, TAU)
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + offset + v(-0.23, 0.23)
    const dx = Math.cos(a)
    const dy = Math.sin(a)
    const len = Math.min(
      (W / 2 + S * 0.065) / Math.max(0.0001, Math.abs(dx)),
      (H / 2 + S * 0.065) / Math.max(0.0001, Math.abs(dy)),
    )
    const root = { x: W / 2 + dx * len, y: H / 2 + dy * len }
    const f = v(0.39, 0.76)
    const site = {
      x: mix(W / 2, root.x, f) + v(-0.035, 0.035) * S,
      y: mix(H / 2, root.y, f) + v(-0.035, 0.035) * S,
    }
    trees.push({
      id: i,
      root,
      site,
      phase: v(0, TAU),
      weight: v(0.77, 1.24),
      aspect: v(0.84, 1.18),
      angle: Math.atan2(site.y - root.y, site.x - root.x),
      branches: [],
      targets: [],
      hit: false,
      hitAge: -100,
      contact: null,
    })
  }

  state.trees = trees
  state.targets = targets

  const step = S * cfg.spacing
  function add(x, y) {
    const t = trees[owner(state, x, y)]
    const q = {
      x,
      y,
      r: step * v(0.72, 1.15),
      phase: v(0, TAU),
      ratio: v(0.68, 1.18),
      angle: v(0, TAU),
      tone: v(0.72, 1.12),
      birth: 0,
    }
    t.targets.push(q)
    targets.push(q)
  }

  for (const t of trees) add(t.site.x, t.site.y)

  for (let i = 0; i < 2400; i++) {
    const x = v(-step * 0.35, W + step * 0.35)
    const y = v(-step * 0.35, H + step * 0.35)
    const spacing = step * (0.88 + 0.2 * Math.sin(x / (S * 0.16) + y / (S * 0.11) + noise[1]))
    if (!targets.some((q) => Math.hypot(x - q.x, y - q.y) < spacing)) add(x, y)
  }

  for (const t of trees) {
    if (!t.targets.length) {
      const q = { ...t.site, r: step, phase: t.phase, angle: t.phase, ratio: 1, tone: 1, birth: 0 }
      t.targets.push(q)
      targets.push(q)
    }
  }
}

/** Recursive branch growth toward each tree's targets. Same as V5.3 makeWood(). */
export function buildWood(state) {
  const { cfg, S, organic } = state

  for (const t of state.trees) {
    t.branches = []
    const r = state.stream(`wood/${t.id}`)
    const v = (a, b) => mix(a, b, r())

    function branch(a, b, width, tipWidth, start, depth) {
      const len = dist(a, b)
      const bend = v(-0.24, 0.24) * len * mix(0.45, 1, organic)
      const dx = b.x - a.x
      const dy = b.y - a.y
      const points = []
      for (let i = 0; i <= 10; i++) {
        const u = i / 10
        const p = lerp(a, b, u)
        const z = Math.sin(Math.PI * u) * bend * (0.75 + 0.25 * Math.sin(u * TAU + t.phase))
        points.push({ x: p.x - (dy / Math.max(1, len)) * z, y: p.y + (dx / Math.max(1, len)) * z })
      }
      const duration = len / (S * 0.22) + 0.09
      t.branches.push({ points, width, tipWidth, start, duration, depth })
      return start + duration
    }

    function grow(from, arr, width, depth, start) {
      if (!arr.length) return
      if (arr.length === 1) {
        const q = arr[0]
        q.birth = branch(from, q, width, Math.max(0.45, width * 0.33), start, depth)
        const count = Math.floor(v(3, 7))
        const a0 = v(0, TAU)
        for (let i = 0; i < count; i++) {
          const a = a0 + (i / count) * TAU + v(-0.6, 0.6)
          const d = q.r * v(0.35, 0.83)
          const end = { x: q.x + Math.cos(a) * d, y: q.y + Math.sin(a) * d }
          if (owner(state, end.x, end.y) !== t.id) continue
          const fork = lerp(from, q, v(0.68, 0.98))
          const time = branch(fork, end, Math.max(0.7, width * 0.4), 0.3, q.birth - 0.08, depth + 1)
          if (r() < 0.72) {
            const a2 = a + v(-1.05, 1.05)
            const d2 = q.r * v(0.14, 0.32)
            const end2 = { x: end.x + Math.cos(a2) * d2, y: end.y + Math.sin(a2) * d2 }
            if (owner(state, end2.x, end2.y) === t.id) branch(end, end2, 0.6, 0.25, time, depth + 2)
          }
        }
        return
      }
      const c = {
        x: arr.reduce((s, q) => s + q.x, 0) / arr.length,
        y: arr.reduce((s, q) => s + q.y, 0) / arr.length,
      }
      const joint = lerp(from, c, depth === 0 ? v(0.25, 0.43) : v(0.4, 0.68))
      const time = branch(from, joint, width, width * 0.7, start, depth)
      const angle = Math.atan2(c.y - from.y, c.x - from.x)
      const sorted = arr.slice().sort((a, b) => {
        const aa = Math.atan2(a.y - joint.y, a.x - joint.x) - angle
        const bb = Math.atan2(b.y - joint.y, b.x - joint.x) - angle
        return Math.atan2(Math.sin(aa), Math.cos(aa)) - Math.atan2(Math.sin(bb), Math.cos(bb))
      })
      const n = arr.length > 5 && depth < 2 ? 3 : 2
      for (let i = 0; i < n; i++) {
        const g = sorted.slice(Math.floor((i * sorted.length) / n), Math.floor(((i + 1) * sorted.length) / n))
        if (g.length) grow(joint, g, Math.max(1, width * 0.72 * Math.sqrt(g.length / arr.length)), depth + 1, time)
      }
    }

    grow(t.root, t.targets, S * (0.017 + cfg.thickness * 0.03) * v(0.8, 1.18), 0, v(0, 0.35))
  }
}
