// src/lib/forest/random.js
//
// Deterministic seed/random utilities ported from the V5.3 reference
// (ascii-forest-v5.3-reference.html). Math is unchanged — only wrapped as
// named exports instead of closure-scoped functions, per Constitution
// Principle I (V5.3 Anatomy Authority) and Principle III (Deterministic
// Single-Seed Generation).

export const TAU = Math.PI * 2

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

export const mix = (a, b, t) => a + (b - a) * t

export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

export const lerp = (a, b, t) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) })

export function smooth(a, b, x) {
  const t = clamp((x - a) / Math.max(0.0001, b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

/** FNV-1a style string hash — same as V5.3. */
export function hash(s) {
  let h = 2166136261
  for (const c of String(s)) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** sfc32-ish seeded PRNG factory — same as V5.3. Returns a () => [0,1) generator. */
export function rng(a) {
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Builds the `stream(key, n=0)` substream accessor bound to one world value.
 * Each (key, n) pair gets its own independent deterministic generator, so
 * tuning one subsystem never perturbs another (Constitution Principle III).
 */
export function createStream(world) {
  return (key, n = 0) => rng(hash(`${world}/${key}/${n}`))
}

/**
 * Production seed policy: a fresh random seed per call unless one is
 * explicitly supplied (used only by the dev regression harness with the
 * fixed reference seed "140795362").
 */
export function createSeed(explicitSeed) {
  if (explicitSeed !== undefined && explicitSeed !== null) return String(explicitSeed)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const buf = new Uint32Array(1)
    crypto.getRandomValues(buf)
    return String(buf[0])
  }
  // Extremely old browsers without crypto: fall back to Math.random (never
  // used for anything security sensitive here, purely cosmetic variety).
  return String(Math.floor(Math.random() * 4294967296))
}
