// Organic, soft-edged clearing painted glyph by glyph in the forest renderer.
// No panel fill, gradient overlay, or modification to the tree geometry.
import { smooth, clamp } from './random'

export function updateClearing(state) {
  const panel = state.clearingElement
  if (!panel || !state.cols) { state.clearingMask = null; return }
  const canvas = state.canvas.getBoundingClientRect()
  const bounds = panel.getBoundingClientRect()
  const rect = r => ({ left: r.left - canvas.left, right: r.right - canvas.left,
    top: r.top - canvas.top, bottom: r.bottom - canvas.top })
  const p = rect(bounds)
  const safe = []
  for (const selector of ['.archive-label', 'h1', '.archive-intro', '.archive-note']) {
    const el = panel.querySelector(selector)
    if (!el) continue
    const range = document.createRange()
    range.selectNodeContents(el)
    for (const r of range.getClientRects()) if (r.width && r.height) safe.push(rect(r))
  }
  // The scrolling list gets a stable, low-ink field, not moving holes per row.
  // Its corners may still contain faint foliage; links remain legible on scroll.
  const list = panel.querySelector('.archive-list')
  if (list) safe.push({ ...rect(list.getBoundingClientRect()), list: true })
  const cx = (p.left + p.right) / 2, cy = (p.top + p.bottom) / 2
  const rx = bounds.width * .73, ry = bounds.height * .75
  if (!rx || !ry) { state.clearingMask = null; return }
  const signature = JSON.stringify([state.cols, state.rows, state.CW, state.CH, p, safe])
  if (signature === state.clearingSignature && state.clearingMask) return
  state.clearingSignature = signature
  const mask = new Float32Array(state.cols * state.rows)
  const phase = state.stream('clearing-shape')() * Math.PI * 2
  const random = state.stream('clearing-glyphs')
  const fringe = Math.min(58, bounds.width * .13)
  for (let row = 0; row < state.rows; row++) for (let col = 0; col < state.cols; col++) {
    const x = (col + .5) * state.CW, y = (row + .5) * state.CH
    const nx = (x - cx) / rx, ny = (y - cy) / ry
    const angle = Math.atan2(ny, nx)
    // Rounded asymmetrical clearing. Low-frequency lobes let canopy fingers
    // reach inward while other portions of the edge recede.
    const shape = Math.pow(Math.pow(Math.abs(nx), 2.3) + Math.pow(Math.abs(ny), 2.3), 1 / 2.3)
    const edge = shape + .10 * Math.sin(angle * 3 + phase)
      + .065 * Math.cos(angle * 5 - phase)
      + .048 * Math.sin(x * .026 + y * .019 + phase)
    let ink = smooth(.46, 1.12, edge)
    // Soft protection around actual typography and list, avoiding a hard
    // rectangular cutout. Leave extremely faint glyphs even at the list edge.
    for (const r of safe) {
      const dx = Math.max(r.left - x, 0, x - r.right)
      const dy = Math.max(r.top - y, 0, y - r.bottom)
      const distance = Math.hypot(dx, dy)
      const inside = dx === 0 && dy === 0
      const innerEdge = inside ? Math.min(x - r.left, r.right - x, y - r.top, r.bottom - y) : 0
      const floor = r.list ? .018 + .075 * (1 - smooth(0, 22, innerEdge)) : .018
      ink = Math.min(ink, floor + (1 - floor) * smooth(3, fringe, distance))
    }
    // Mix thinning with opacity, keeping individual glyphs legible in the
    // transition rather than putting a translucent sheet over the entire canvas.
    const keep = .15 + .85 * Math.sqrt(ink)
    const tone = .78 + .44 * random()
    const present = random() < keep
    mask[row * state.cols + col] = present ? clamp(Math.pow(ink, 1.28) * tone, 0, 1) : 0
    if (ink > .999) mask[row * state.cols + col] = 1
  }
  state.clearingMask = mask
}

export function clearingOpacity(state, x, y) {
  if (!state.clearingMask) return 1
  const col = Math.floor(x / state.CW), row = Math.floor(y / state.CH)
  if (col < 0 || row < 0 || col >= state.cols || row >= state.rows) return 1
  return state.clearingMask[row * state.cols + col]
}
