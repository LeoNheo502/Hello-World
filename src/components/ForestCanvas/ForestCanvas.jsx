import { useEffect, useRef } from 'react'
import { createForest } from '../../lib/forest'
import './ForestCanvas.css'

function ForestCanvas({ className, clearingRef, sceneKey, mode = 'interactive' }) {
  const canvasRef = useRef(null)
  const forestRef = useRef(null)
  const resizeRef = useRef(null)
  const initialMode = useRef(mode)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const forest = createForest(canvas, { reducedMotion, clearingElement: clearingRef?.current, mode: initialMode.current })
    forestRef.current = forest
    let frame = null
    const scheduleResize = () => {
      if (frame !== null) return
      frame = requestAnimationFrame(() => { frame = null; forest.resize() })
    }
    resizeRef.current = scheduleResize
    const observer = new ResizeObserver(scheduleResize)
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      if (frame !== null) cancelAnimationFrame(frame)
      forest.destroy()
      forestRef.current = resizeRef.current = null
    }
  }, [clearingRef])

  useEffect(() => {
    const forest = forestRef.current
    if (!forest) return undefined
    forest.setMode(mode)
    const panel = clearingRef?.current || null
    forest.setClearingElement(panel)
    if (mode === 'paused') return undefined
    resizeRef.current?.()
    const observer = new ResizeObserver(() => resizeRef.current?.())
    if (panel) {
      observer.observe(panel)
      for (const el of panel.children) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [sceneKey, mode, clearingRef])

  return <canvas ref={canvasRef} className={['forest-canvas', className].filter(Boolean).join(' ')} aria-hidden="true" />
}

export default ForestCanvas
