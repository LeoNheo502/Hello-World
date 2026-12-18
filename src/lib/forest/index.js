// src/lib/forest/index.js
//
// Public engine entry point. See
// specs/001-ascii-landing-contrast/contracts/forest-engine.md for the
// createForest(canvas, options) contract this implements.

import { createStream, createSeed, hash } from './random'
import { createConfig, DEFAULT_ORGANIC } from './config'
import { buildLayout, buildWood } from './geometry'
import { buildLeaves } from './foliage'
import { drawWood, drawLeaves, tickPhysics, attachInteraction } from './interaction'
import { render } from './render'
import { updateClearing } from './clearing'

/**
 * Creates and mounts one forest world on `canvas`. All state lives in the
 * closure below (never on shared module-level variables), so multiple
 * instances — including React 19 StrictMode's mount→unmount→mount dev
 * cycle — never interfere with each other.
 */
export function createForest(canvas, options = {}) {
  const ctx = canvas.getContext('2d')
  const wc = document.createElement('canvas')
  const wood = wc.getContext('2d', { willReadFrequently: true })

  const seedValue = createSeed(options.seed)
  const world = hash(seedValue)
  const stream = createStream(world)
  const organic = options.organic ?? DEFAULT_ORGANIC
  const { cfg, noise } = createConfig(stream)

  const state = {
    canvas,
    clearingElement: options.clearingElement ?? null,
    clearingMask: null,
    ctx,
    wc,
    wood,
    seed: seedValue,
    world,
    stream,
    organic,
    season: 0,
    cfg,
    noise,
    W: 700,
    H: 500,
    S: 500,
    CW: 4.8,
    CH: 7,
    cols: 0,
    rows: 0,
    dpr: 1,
    trees: [],
    targets: [],
    cells: [],
    clusters: [],
    owners: new Int16Array(0),
    leafGrid: new Float32Array(0),
    leafTone: new Float32Array(0),
    leafLight: new Float32Array(0),
    leafSeam: new Float32Array(0),
    hidden: false,
    age: 0, // begin with the existing V5.3 branch-growth timeline
    last: 0,
    lastClick: -100,
    curveStart: -100,
    oldCurve: 0,
    newCurve: 0,
    particles: [],
    movingLeaves: [],
    pendingRegrowth: false,
    pointer: { x: 0, y: 0, active: false },
    focus: { x: 0, y: 0, p: 0, dx: 0, dy: 0 },
    track: { x: 0, y: 0, p: 0 },
    down: null,
    reducedMotion: !!options.reducedMotion,
    rafId: null,
    destroyed: false,
  }

  state.oldCurve = state.newCurve = stream('curve')() * Math.PI * 2

  function rebuild() {
    buildLayout(state)
    buildWood(state)
    buildLeaves(state)
  }

  function resize() {
    const b = canvas.getBoundingClientRect()
    if (!b.width || !b.height) return
    const W = Math.round(b.width)
    const H = Math.round(b.height)
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    // ResizeObserver fires once on mount; avoid rebuilding the same world twice.
    if (state.cols && W === state.W && H === state.H && dpr === state.dpr) {
      updateClearing(state)
      if (state.reducedMotion) { drawWood(state); drawLeaves(state); render(state) }
      return
    }
    state.W = W
    state.H = H
    state.S = Math.min(state.W, state.H)
    state.CW = state.W < 430 ? 4.1 : 4.8
    state.CH = state.W < 430 ? 6 : 7
    state.cols = Math.ceil(state.W / state.CW)
    state.rows = Math.ceil(state.H / state.CH)
    state.dpr = dpr
    canvas.width = Math.round(state.W * state.dpr)
    canvas.height = Math.round(state.H * state.dpr)
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0)
    wc.width = state.cols * 2
    wc.height = state.rows * 2
    wood.setTransform(2 / state.CW, 0, 0, 2 / state.CH, 0, 0)

    const n = state.cols * state.rows
    state.leafGrid = new Float32Array(n)
    state.leafTone = new Float32Array(n)
    state.leafLight = new Float32Array(n)
    state.leafSeam = new Float32Array(n)

    state.pointer.x = state.focus.x = state.track.x = state.W / 2
    state.pointer.y = state.focus.y = state.track.y = state.H / 2
    state.particles = []
    state.movingLeaves = []
    state.pendingRegrowth = false

    rebuild()
    updateClearing(state)

    if (state.reducedMotion) {
      state.age = Math.max(state.age, 40) // fully grown, static frame
      drawWood(state)
      drawLeaves(state)
      render(state)
    }
  }

  let running = false

  function settled() {
    return (
      !state.pointer.active &&
      state.focus.p < 0.01 &&
      state.track.p < 0.01 &&
      state.particles.length === 0 &&
      !state.pendingRegrowth &&
      state.age - state.lastClick > 5
    )
  }

  function tick(now) {
    if (state.destroyed) return
    if (!state.cols || now - state.last < 33) {
      state.rafId = requestAnimationFrame(tick)
      return
    }
    const dt = Math.min(0.12, state.last ? (now - state.last) / 1000 : 0.033)
    state.last = now
    state.age += dt
    tickPhysics(state, dt)
    // Let the burst paint before the expensive seasonal canopy rebuild.
    if (state.pendingRegrowth && state.age - state.lastClick >= 1.6) {
      state.pendingRegrowth = false
      buildLeaves(state)
    }
    drawWood(state)
    drawLeaves(state)
    render(state)

    if (state.reducedMotion && settled()) {
      running = false
      return // stop the loop instead of animating ambient motion indefinitely
    }
    state.rafId = requestAnimationFrame(tick)
  }

  function ensureRunning() {
    if (running || state.destroyed) return
    running = true
    state.last = 0
    state.rafId = requestAnimationFrame(tick)
  }

  const detachInteraction = attachInteraction(state, canvas, () => {
    if (state.reducedMotion) ensureRunning()
  })

  resize()
  if (!state.reducedMotion) ensureRunning()

  return {
    resize,
    setClearingElement(element) {
      if (state.clearingElement === element) return
      state.clearingElement = element
      state.clearingSignature = null
      updateClearing(state)
    },
    destroy() {
      state.destroyed = true
      running = false
      if (state.rafId) cancelAnimationFrame(state.rafId)
      detachInteraction()
    },
  }
}
