# Internal Module Contract: `src/lib/forest`

This feature has no external/network API. The "contract" below is the internal boundary between the
generation engine (framework-agnostic) and the React layer, so either side can change independently.

## `createForest(canvas, options?) -> ForestHandle`

```ts
function createForest(
  canvas: HTMLCanvasElement,
  options?: {
    seed?: string | number;        // defaults to a fresh random seed (crypto RNG)
    reducedMotion?: boolean;       // defaults to matching the OS/browser preference at call time
  }
): ForestHandle;

interface ForestHandle {
  resize(): void;    // re-read canvas.getBoundingClientRect() and rebuild the world for the new size
  destroy(): void;   // cancel the animation frame, remove any internally-added listeners, free buffers
}
```

**Guarantees**:

- Calling `createForest` twice with the same `seed` and the same `canvas` client size produces the same
  tree layout, branch geometry, and foliage placement (Principle III / spec SC-004).
- `createForest` attaches its own `pointermove`/`pointerdown`/`pointerup`/`pointerleave`/`pointercancel`
  listeners **on the given canvas element only** — it never attaches document/window-level listeners that
  could intercept clicks on future sibling content (spec FR-012).
- `destroy()` leaves no running `requestAnimationFrame`, no dangling `ResizeObserver`, and no retained
  reference to `canvas` (safe to call from a React `useEffect` cleanup, including React 19 Strict Mode's
  mount→unmount→mount cycle).
- When `reducedMotion` is `true`, `createForest` renders the fully-grown forest once and does not start a
  continuous animation loop (ambient wiggle/particle motion is skipped); pointer-driven leaf avoidance
  still works on demand since it is not purely decorative motion.

## `<ForestCanvas />` (React component contract)

```ts
// src/components/ForestCanvas/ForestCanvas.jsx
function ForestCanvas(props: {
  className?: string;   // passed through to the underlying <canvas>
}): JSX.Element;
```

- Owns one `<canvas>` and exactly one `ForestHandle` for its lifetime.
- Creates the handle in a `useEffect` on mount, calls `resize()` from a `ResizeObserver`, and calls
  `destroy()` on unmount.
- Reads `window.matchMedia('(prefers-reduced-motion: reduce)')` once on mount and passes it through; does
  not need to react to the media query changing mid-session (acceptable per spec — edge case is "respect
  the preference," not "live-update it").
- Renders no text, buttons, or inputs — purely the canvas element.

## `<LandingPage />` (composition contract)

```ts
// src/components/LandingPage/LandingPage.jsx
function LandingPage(): JSX.Element;
```

- Fullscreen wrapper that renders `<ForestCanvas />` plus a currently-empty sibling content layer (a
  plain `<div>` landmark) reserved for future typography, per spec User Story 4 / FR-013. The content
  layer MUST be a real DOM sibling (not canvas-drawn), MUST NOT reserve a permanently empty central
  rectangle, and MUST NOT be populated with placeholder/final copy by this feature.
