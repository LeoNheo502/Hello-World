import { useEffect, useRef } from 'react'
import { createForest } from '../../lib/forest'
import './ForestCanvas.css'

/**
 * Mounts the ASCII forest engine on a full-size <canvas>. Renders no UI of
 * its own — see contracts/forest-engine.md for the component contract this
 * implements (Constitution Principle II: Production-Only Interface).
 */
function ForestCanvas({ className, clearingRef, sceneKey }) {
  const canvasRef = useRef(null)
  const forestRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const reducedMotion =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false

    const panel = clearingRef?.current
    const forest = createForest(canvas, { reducedMotion, clearingElement: panel })
    forestRef.current = forest

    const observer = new ResizeObserver(() => forest.resize())
    observer.observe(canvas)
    if (panel) observer.observe(panel)
    if (panel) for (const el of panel.children) observer.observe(el)

    return () => {
      observer.disconnect()
      forest.destroy()
      forestRef.current = null
    }
  }, [clearingRef])

  useEffect(() => {
    // Same mounted canvas/world on every route; only the text-clearing target changes.
    const forest = forestRef.current
    if (!forest) return undefined
    const id = requestAnimationFrame(() => {
      forest.setClearingElement(clearingRef?.current || null)
      forest.resize()
    })
    return () => cancelAnimationFrame(id)
  }, [sceneKey, clearingRef])

  return <canvas ref={canvasRef} className={['forest-canvas', className].filter(Boolean).join(' ')} aria-hidden="true" />
}

export default ForestCanvas
