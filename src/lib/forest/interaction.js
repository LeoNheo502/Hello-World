// src/lib/forest/interaction.js
//
// Pointer/touch interaction physics and particle simulation — ported from
// the V5.3 reference's deform()/stroke()/drawWood()/radius()/drawLeaves()/
// poof()/frame() pointer+particle sections (Constitution Principle I for
// the physics constants, FR-010/FR-011/FR-012 for the interaction contract).
// stroke()'s grayscale gradient is kept byte-for-byte: it is only a
// luminance proxy baked into the offscreen `wood` raster — the actual bark
// color palette lives in render.js (see research.md R1).

import { clamp, smooth, mix, dist, lerp } from './random'

export function deform(state, q, t) {
  const { S, cfg, track, focus, age, curveStart, oldCurve, newCurve } = state
  const flex = smooth(0, S * 0.37, dist(q, t.root))
  const x = q.x - t.root.x
  const y = q.y - t.root.y
  let a = Math.atan2(track.y - t.root.y, track.x - t.root.x) - t.angle
  a = Math.atan2(Math.sin(a), Math.cos(a))
  const rotation = clamp(a * 0.17, -0.25, 0.25) * cfg.track * track.p * flex
  let dx = x * (Math.cos(rotation) - 1) - y * Math.sin(rotation)
  let dy = x * Math.sin(rotation) + y * (Math.cos(rotation) - 1)
  const k = smooth(0, 1.7, age - curveStart)
  const amp = S * 0.032 * cfg.curve * flex
  dx += amp * mix(Math.sin(q.y / (S * 0.22) + oldCurve + t.phase), Math.sin(q.y / (S * 0.22) + newCurve + t.phase), k)
  dy += amp * mix(Math.cos(q.x / (S * 0.19) + oldCurve + t.phase), Math.cos(q.x / (S * 0.19) + newCurve + t.phase), k)
  const px = q.x - focus.x
  const py = q.y - focus.y
  const d = Math.hypot(px, py)
  if (d > 0.01) {
    const push = cfg.woodBend * flex * focus.p * (1 - smooth(0, cfg.smallCursor * 0.6, d))
    dx += (px / d) * push
    dy += (py / d) * push
  }
  if (t.contact && age - t.hitAge < 2.6) {
    const time = age - t.hitAge
    const z = Math.sin(time * 19) * Math.exp(-time * 3) * cfg.wiggle * flex * (1 - smooth(0, S * 0.23, dist(q, t.contact)))
    dx += t.normal.x * z
    dy += t.normal.y * z
  }
  return { x: q.x + dx, y: q.y + dy }
}

function stroke(state, a, b, width) {
  const { wood } = state
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy)
  if (len < 0.001) return
  wood.lineWidth = Math.max(0.36, width)
  if (width > 2.7) {
    let nx = -dy / len
    let ny = dx / len
    if (nx + ny * 0.65 > 0) {
      nx = -nx
      ny = -ny
    }
    const x = (a.x + b.x) / 2
    const y = (a.y + b.y) / 2
    const g = wood.createLinearGradient(x - nx * width * 0.5, y - ny * width * 0.5, x + nx * width * 0.5, y + ny * width * 0.5)
    g.addColorStop(0, '#080808')
    g.addColorStop(0.25, '#202020')
    g.addColorStop(0.53, '#555555')
    g.addColorStop(0.78, '#bdbdbd')
    g.addColorStop(1, '#777777')
    wood.strokeStyle = g
  } else {
    wood.strokeStyle = '#000000'
  }
  wood.beginPath()
  wood.moveTo(a.x, a.y)
  wood.lineTo(b.x, b.y)
  wood.stroke()
}

export function drawWood(state) {
  const { wood, W, H, CW, CH, trees, age, pointer, focus } = state
  wood.clearRect(0, 0, W + CW, H + CH)
  wood.lineCap = 'round'
  wood.lineJoin = 'round'

  for (const t of trees) {
    let nearest = Infinity
    let hit = null
    let normal = null
    for (const b of t.branches) {
      const progress = clamp((age - b.start) / b.duration, 0, 1) * 10
      if (!progress) continue
      const pts = b.points.map((q) => deform(state, q, t))
      for (let i = 1; i <= Math.ceil(progress); i++) {
        const a = pts[i - 1]
        const q = lerp(a, pts[i], Math.min(1, progress - i + 1))
        const width = mix(b.width, b.tipWidth, (i - 1) / 10)
        stroke(state, a, q, width)
        if (pointer.active) {
          const dx = q.x - a.x
          const dy = q.y - a.y
          const l = dx * dx + dy * dy
          const z = clamp(((focus.x - a.x) * dx + (focus.y - a.y) * dy) / Math.max(0.001, l), 0, 1)
          const p = { x: a.x + dx * z, y: a.y + dy * z }
          const d = dist(p, focus) - width * 0.5
          if (d < nearest) {
            nearest = d
            hit = p
            const len = Math.hypot(dx, dy) || 1
            normal = { x: -dy / len, y: dx / len }
          }
        }
      }
    }
    if (pointer.active && nearest < 7 && !t.hit && hit) {
      t.hit = true
      t.hitAge = age
      t.contact = hit
      t.normal = normal
    }
    if (!pointer.active || nearest > 15) t.hit = false
  }
}

/**
 * A local displacement field, not a circular eraser. Crown phase and smooth
 * spatial variation make neighboring leaves bend in small coherent groups.
 * Movement remains inside the original canopy's ownership map.
 */
function displacedLeaf(state, c) {
  const { focus, cfg, noise, CW, CH, cols, rows, owners } = state
  const dx = c.x - focus.x
  const dy = c.y - focus.y
  const d = Math.hypot(dx, dy)
  const R = cfg.smallCursor * 0.65
  if (focus.p < 0.002 || d > R * 1.65) return null

  const a = d > 0.01 ? Math.atan2(dy, dx) : c.phase
  const wave = Math.sin(a * 3 + noise[7]) * 0.19 + Math.cos(a * 2 + noise[8]) * 0.12
  const texture = Math.sin(c.x * 0.075 + c.y * 0.043 + noise[9]) * 0.12
  const wake = (Math.cos(a) * focus.dx + Math.sin(a) * focus.dy) * 0.20
  const radius = R * (1.04 + wave + texture + wake * 0.65)
  const influence = focus.p * (1 - smooth(radius * 0.10, radius * 1.12, d))
  if (influence < 0.012) return null

  // An oblique, locally varying push lets the leaf groups slide past the
  // pointer instead of opening an empty, perfectly round tracking hole.
  const bend = 0.48 * Math.sin(c.x * 0.062 - c.y * 0.071 + c.phase)
  const direction = a + bend + 0.18 * Math.sin(a * 2 + noise[10])
  // Different foliage groups have different attachment strengths. Some
  // leaves barely move while their neighbors yield: no uniform empty rim.
  const attachment = 0.65 * Math.sin(c.x * 0.105 + c.y * 0.041 + c.phase)
    + 0.35 * Math.cos(c.x * 0.043 - c.y * 0.12 + noise[11])
  const mobility = mix(0.18, 1, smooth(-0.65, 0.65, attachment))
  const push = Math.min(12, cfg.travel * 0.72) * influence * mobility
  const mx = Math.cos(direction) * push
  const my = Math.sin(direction) * push

  // Shorten the movement if it would cross a crown gap or another tree.
  // Check each intermediate cell too; never jump over a narrow gap.
  let safe = 1
  const steps = Math.max(1, Math.ceil(push / Math.min(CW, CH)))
  for (let step = 1; step <= steps; step++) {
    const t = step / steps
    const col = Math.floor((c.x + mx * t) / CW)
    const row = Math.floor((c.y + my * t) / CH)
    if (col < 0 || col >= cols || row < 0 || row >= rows || owners[row * cols + col] !== c.tree) {
      safe = (step - 1) / steps
      break
    }
  }
  if (push * safe < 0.35) return null
  return { x: c.x + mx * safe, y: c.y + my * safe }
}

export function drawLeaves(state) {
  const { leafGrid, leafTone, leafLight, leafSeam, hidden, cells, age, lastClick, movingLeaves } = state
  leafGrid.fill(0)
  movingLeaves.length = 0
  if (hidden) return

  for (const c of cells) {
    if (state.clearingMask && !state.clearingMask[c.index]) continue
    const grow = smooth(0, 0.7, age - Math.max(c.birth, lastClick + 1.8 + c.order * 2))
    if (grow < 0.015) continue
    const den = c.tone * grow
    const moved = displacedLeaf(state, c)
    if (moved) {
      // Render at fractional coordinates: no hard-edged grid snapping or
      // density erasure, and the leaf smoothly returns as focus.p decays.
      movingLeaves.push({ ...moved, den, tone: c.tone, light: c.light, seam: c.seam })
      continue
    }
    const index = c.index
    leafGrid[index] = 1 - (1 - leafGrid[index]) * (1 - den)
    leafTone[index] = c.tone
    leafLight[index] = c.light
    leafSeam[index] = c.seam
  }
}

export function poof(state, x = state.W / 2, y = state.H / 2) {
  const { cols, CW, CH, leafGrid, leafTone, leafLight, leafSeam, movingLeaves } = state
  const candidates = []
  for (let i = 0; i < leafGrid.length; i++) {
    if (leafGrid[i] < 0.14) continue
    candidates.push({ x: (i % cols) * CW + CW / 2, y: Math.floor(i / cols) * CH + CH / 2,
      den: leafGrid[i], tone: leafTone[i], light: leafLight[i], seam: leafSeam[i] })
  }
  for (const leaf of movingLeaves) if (leaf.den >= 0.14) candidates.push(leaf)
  // Ignore repeat clicks when foliage is already gone: they must not keep
  // postponing the scheduled regrowth indefinitely.
  if (!candidates.length) return

  const sample = state.stream('particle-sample', state.season + 1)
  const r = state.stream('particles', state.season + 1)
  const limit = Math.min(2600, Math.max(300, Math.round(state.W * state.H / 440)), candidates.length)
  // Partial Fisher-Yates: bounded and evenly sampled across the entire
  // canopy, unlike truncating a row-major array to its last 5000 entries.
  state.particles = []
  if (!state.reducedMotion) for (let i = 0; i < limit; i++) {
    const j = i + Math.floor(sample() * (candidates.length - i))
    ;[candidates[i], candidates[j]] = [candidates[j], candidates[i]]
    const c = candidates[i]
    const a = Math.atan2(c.y - y, c.x - x) + (r() - 0.5) * 0.8
    const speed = 65 + r() * 150
    state.particles.push({
      x: c.x, y: c.y,
      vx: Math.cos(a) * speed + (r() - 0.5) * 45,
      vy: Math.sin(a) * speed - 35 - r() * 70,
      age: 0,
      life: 1.1 + r() * 1.1,
      opacity: mix(0.72, 1, c.den),
      size: CH * mix(1.15, 1.75, r()),
      char: '+*#%;'[Math.floor(r() * 5)],
      tone: c.tone, light: c.light, seam: c.seam,
    })
  }
  state.oldCurve = state.newCurve
  state.season++
  state.newCurve = state.stream('curve', state.season)() * Math.PI * 2
  state.curveStart = state.lastClick = state.age
  state.hidden = false
  state.pendingRegrowth = true
}

/** Pointer/track smoothing + gravity-particle integration. Same constants as V5.3 frame(). */
export function tickPhysics(state, dt) {
  const { pointer, focus, track, particles, H } = state
  const f = 1 - Math.exp(-dt * 12)
  const g = 1 - Math.exp(-dt * 3.5)
  const dx = pointer.x - focus.x
  const dy = pointer.y - focus.y
  const speed = Math.hypot(dx, dy) + 18
  focus.dx += (dx / speed - focus.dx) * g
  focus.dy += (dy / speed - focus.dy) * g
  focus.x += dx * f
  focus.y += (pointer.y - focus.y) * f
  focus.p += ((pointer.active ? 1 : 0) - focus.p) * f
  track.x += (pointer.x - track.x) * g
  track.y += (pointer.y - track.y) * g
  track.p += ((pointer.active ? 1 : 0) - track.p) * g

  for (const q of particles) {
    q.age += dt
    q.vy += 145 * dt
    q.vx *= Math.exp(-dt * 0.5)
    q.x += q.vx * dt
    q.y += q.vy * dt
  }
  state.particles = particles.filter((q) => q.age < q.life && q.y < H + 30)
}

/**
 * Attaches pointer/touch listeners scoped to `canvas` only (never
 * document/window), so future sibling navigation/links/text selection are
 * never intercepted (spec FR-012). Returns a cleanup function.
 */
export function attachInteraction(state, canvas, onActivity) {
  const pos = (e) => {
    const b = canvas.getBoundingClientRect()
    state.pointer.x = e.clientX - b.left
    state.pointer.y = e.clientY - b.top
    state.pointer.active = true
  }
  const onMove = (e) => {
    pos(e)
    onActivity?.()
  }
  const onDown = (e) => {
    if (e.button !== 0) return
    pos(e)
    state.down = { x: state.pointer.x, y: state.pointer.y, time: performance.now() }
    try {
      canvas.setPointerCapture(e.pointerId)
    } catch {
      /* pointer capture is best-effort */
    }
    onActivity?.()
  }
  const onUp = (e) => {
    pos(e)
    if (state.down && dist(state.pointer, state.down) < 8 && performance.now() - state.down.time < 500) {
      poof(state, state.pointer.x, state.pointer.y)
    }
    state.down = null
    if (e.pointerType !== 'mouse') state.pointer.active = false
    onActivity?.()
  }
  const onLeave = () => {
    state.pointer.active = false
    state.down = null
  }

  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('pointercancel', onLeave)

  return () => {
    canvas.removeEventListener('pointermove', onMove)
    canvas.removeEventListener('pointerdown', onDown)
    canvas.removeEventListener('pointerup', onUp)
    canvas.removeEventListener('pointerleave', onLeave)
    canvas.removeEventListener('pointercancel', onLeave)
  }
}
