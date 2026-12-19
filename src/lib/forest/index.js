import { createStream, createSeed, hash, TAU } from './random'
import { createConfig, DEFAULT_ORGANIC } from './config'
import { buildLayout, buildWood } from './geometry'
import { buildLeaves } from './foliage'
import { drawWood, drawLeaves, tickPhysics, attachInteraction } from './interaction'
import { render } from './render'
import { updateClearing } from './clearing'

export function createForest(canvas, options = {}) {
  const world = hash(createSeed(options.seed))
  const stream = createStream(world)
  const curve = stream('curve')() * TAU
  const reduced = !!options.reducedMotion
  const wc = document.createElement('canvas')
  const state = {
    canvas, wc, world, stream, ...createConfig(stream),
    ctx: canvas.getContext('2d'),
    wood: wc.getContext('2d', { willReadFrequently: true }),
    organic: options.organic ?? DEFAULT_ORGANIC,
    clearingElement: options.clearingElement ?? null,
    reducedMotion: reduced,
    season: 0, age: 0, lastClick: -100, curveStart: -100,
    oldCurve: curve, newCurve: curve,
    pointer: { active: false }, focus: { p: 0, dx: 0, dy: 0 }, track: { p: 0 },
    particles: [], movingLeaves: [], pendingRegrowth: false, down: null,
  }
  let frame = null
  let last = 0
  let dt = 0.033
  let destroyed = false
  let grownAt = 0

  function paint() {
    drawWood(state)
    drawLeaves(state)
    render(state)
  }

  function wake() {
    if (!destroyed && frame === null && state.cols) {
      last = 0
      frame = requestAnimationFrame(tick)
    }
  }

  function tick(now) {
    if (destroyed) return
    if (now - last >= 33) {
      if (last) dt = Math.min(0.12, (now - last) / 1000)
      else if (reduced) dt = 0.033
      last = now
      state.age += dt
      tickPhysics(state, dt)
      const sinceClick = state.age - state.lastClick
      if (state.pendingRegrowth && sinceClick >= 1.6) {
        state.pendingRegrowth = false
        buildLeaves(state)
      }
      paint()

      // Once growth and motion finish, the canvas retains the final frame.
      const epsilon = reduced ? 0.01 : 1e-9
      if (state.age >= grownAt && sinceClick > 5 && !state.particles.length &&
          !state.pointer.active && state.focus.p < epsilon && state.track.p < epsilon) {
        frame = null
        return
      }
    }
    frame = requestAnimationFrame(tick)
  }

  function resize() {
    if (destroyed) return
    const box = canvas.getBoundingClientRect()
    const W = Math.round(box.width), H = Math.round(box.height)
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (!W || !H) return
    const changed = W !== state.W || H !== state.H || dpr !== state.dpr
    if (changed) {
      const [CW, CH] = W < 430 ? [4.1, 6] : [4.8, 7]
      const cols = Math.ceil(W / CW), rows = Math.ceil(H / CH)
      Object.assign(state, { W, H, S: Math.min(W, H), CW, CH, cols, rows, dpr })
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      wc.width = cols * 2
      wc.height = rows * 2
      state.wood.setTransform(2 / CW, 0, 0, 2 / CH, 0, 0)

      for (const p of [state.pointer, state.focus, state.track]) {
        p.x = W / 2
        p.y = H / 2
      }
      state.particles.length = state.movingLeaves.length = 0
      state.pendingRegrowth = false
      buildLayout(state)
      buildWood(state)
      buildLeaves(state)
      // Leaf birth jitter is at most 0.6 s, followed by 0.7 s of growth.
      grownAt = 0
      for (const tree of state.trees) {
        for (const b of tree.branches) grownAt = Math.max(grownAt, b.start + b.duration + 1.3)
      }
      if (reduced) state.age = Math.max(state.age, 40)
    }
    const previous = state.clearingMask
    updateClearing(state)
    if (changed || previous !== state.clearingMask) {
      if (reduced || state.age >= grownAt) paint()
      else wake()
    }
  }

  const detach = attachInteraction(state, canvas, wake)
  resize()
  return {
    resize,
    setClearingElement(element) {
      if (state.clearingElement === element) return
      state.clearingElement = element
      resize()
    },
    destroy() {
      if (destroyed) return
      destroyed = true
      if (frame !== null) cancelAnimationFrame(frame)
      detach()
    },
  }
}
