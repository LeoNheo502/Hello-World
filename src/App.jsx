import { useEffect, useRef, useState } from 'react'
import ForestCanvas from './components/ForestCanvas/ForestCanvas'
import LandingPage from './components/LandingPage/LandingPage'
import Exercise3 from './exercises/BT3/Exercise3'
import Exercise4 from './exercises/BT4/Exercise4'
import Exercise5 from './exercises/BT5/Exercise5'
import Exercise6 from './exercises/BT6/Exercise6'
import Exercise7 from './exercises/BT7/Exercise7'
import Exercise8 from './exercises/BT8/Exercise8'
import Exercise9 from './exercises/BT9/Exercise9'
import { exercises } from './exercises/catalog'
import './App.css'
import './archive-workspace.css'

const pages = { bt3: Exercise3, bt4: Exercise4, bt5: Exercise5, bt6: Exercise6, bt7: Exercise7, bt8: Exercise8, bt9: Exercise9 }
const getRoute = () => window.location.hash.replace(/^#\/?/, '').replace(/\/$/, '')

export default function App() {
  const [route, setRoute] = useState(getRoute)
  const [expanded, setExpanded] = useState(false)
  const clearingRef = useRef(null)
  const contentRef = useRef(null)
  const cursorLabelRef = useRef(null)
  const closeRef = useRef(null)
  const cursorMotion = useRef({ frame: null, x: 0, y: 0, width: 0, height: 0 })

  const Exercise = Object.hasOwn(pages, route) ? pages[route] : null
  const currentIndex = exercises.findIndex(item => item.id === route)
  const current = exercises[currentIndex]
  const previous = currentIndex > 0 ? exercises[currentIndex - 1] : null
  const next = currentIndex >= 0 ? exercises[currentIndex + 1] : null
  const isExpanded = Boolean(Exercise && expanded)

  // At most one compositor transform per displayed frame. Measure once on
  // entry, never read layout on every pointermove.
  function moveCursorLabel(event) {
    const label = cursorLabelRef.current
    if (!label || event.pointerType !== 'mouse') return
    const motion = cursorMotion.current
    motion.x = event.clientX
    motion.y = event.clientY
    if (!motion.width) {
      motion.width = label.offsetWidth
      motion.height = label.offsetHeight
    }
    if (motion.frame !== null) return
    motion.frame = requestAnimationFrame(() => {
      motion.frame = null
      if (cursorLabelRef.current !== label) return
      const offset = 14, edge = 10
      const x = motion.x + offset + motion.width > window.innerWidth - edge
        ? motion.x - offset - motion.width : motion.x + offset
      const y = motion.y + offset + motion.height > window.innerHeight - edge
        ? motion.y - offset - motion.height : motion.y + offset
      label.style.transform = `translate3d(${Math.max(edge, x)}px, ${Math.max(edge, y)}px, 0)`
      if (label.dataset.visible !== 'true') label.dataset.visible = 'true'
    })
  }

  function hideCursorLabel() {
    const motion = cursorMotion.current
    if (motion.frame !== null) cancelAnimationFrame(motion.frame)
    motion.frame = null
    motion.width = motion.height = 0
    if (cursorLabelRef.current) delete cursorLabelRef.current.dataset.visible
  }

  useEffect(() => {
    const onChange = () => {
      hideCursorLabel()
      setExpanded(false)
      setRoute(getRoute())
    }
    const onBlur = hideCursorLabel
    window.addEventListener('hashchange', onChange)
    window.addEventListener('blur', onBlur)
    window.addEventListener('resize', onBlur)
    return () => {
      window.removeEventListener('hashchange', onChange)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('resize', onBlur)
      hideCursorLabel()
    }
  }, [])

  useEffect(() => {
    // BT05/BT06/BT07 demonstrate useEffect by managing their own document titles.
    if (route === 'bt5' || route === 'bt6' || route === 'bt7' || route === 'bt8' || route === 'bt9') return
    document.title = current
      ? `BT${current.number} | Ứng dụng Web`
      : 'Ứng dụng Web | Learning Archive'
  }, [route, current])

  useEffect(() => {
    if (!Exercise) return
    contentRef.current?.scrollTo(0, 0)
    // Do not autofocus the preview: its call-to-action should appear only
    // on hover or intentional keyboard focus, not on initial page load.
    if (isExpanded) closeRef.current?.focus({ preventScroll: true })
  }, [route, isExpanded, Exercise])

  useEffect(() => {
    if (!isExpanded) return
    function onKeyDown(event) {
      if (event.key === 'Escape') setExpanded(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isExpanded])

  return (
    <div className={`archive-workspace${route ? ' archive-workspace--module' : ' archive-workspace--landing'}${isExpanded ? ' archive-workspace--expanded' : ''}`}>
      {/* A single, persistent procedural forest: navigation never re-rolls the world. */}
      <ForestCanvas className="archive-workspace__forest" clearingRef={clearingRef} mode={isExpanded ? 'paused' : route ? 'static' : 'interactive'} sceneKey={`${route || 'home'}:${isExpanded ? 'open' : 'preview'}`} />

      {!route ? (
        <LandingPage exercises={exercises} panelRef={clearingRef} />
      ) : (
        <div className="exercise-shell" key={route}>
          <header className="exercise-header" hidden={isExpanded}>
            <a className="archive-home" href="#/" aria-label="Về trang chủ">← <span>Ứng dụng Web</span></a>
            <span className="exercise-current">501250255 <i>/</i> Bài {current?.number || '—'}</span>
            <nav className="exercise-pagination" aria-label="Điều hướng bài tập">
              {previous
                ? <a href={`#/${previous.id}`} aria-label={`Bài trước: ${previous.number}`} title={`Bài ${previous.number}`}>←</a>
                : <span className="nav-disabled" aria-disabled="true" aria-label="Không có bài trước">←</span>}
              {next
                ? <a href={`#/${next.id}`} aria-label={`Bài tiếp theo: ${next.number}`} title={`Bài ${next.number}`}>→</a>
                : <span className="nav-disabled" aria-disabled="true" aria-label="Không có bài tiếp theo">→</span>}
            </nav>
          </header>

          <main ref={contentRef} className="exercise-content" onDoubleClick={event => {
            // Only the empty backdrop closes the window; text selection won't.
            if (isExpanded && event.target === event.currentTarget) setExpanded(false)
          }}>
            {Exercise ? (
              <section ref={clearingRef} className="archive-module-panel" aria-labelledby="module-title">
                <div className="archive-module-intro" hidden={isExpanded}>
                  <p className="archive-label">EXERCISE / {current?.number} — REACT LEARNING ARCHIVE</p>
                  <h1 id="module-title">{current?.title}<span>.</span></h1>
                  <p className="archive-intro">{current?.description}</p>
                </div>

                <div className="archive-application-window">
                  <div className="archive-application-chrome" hidden={isExpanded} aria-hidden="true">
                    <span className="archive-window-mark" aria-hidden="true">—</span>
                    <span>APPLICATION / {current?.number}</span>
                    <span>↗</span>
                  </div>
                  {isExpanded && (
                    <button ref={closeRef} className="archive-window-close" type="button" onClick={() => setExpanded(false)} aria-label="Thu nhỏ ứng dụng" title="Thu nhỏ (Esc)">×</button>
                  )}
                  <div className="archive-application-body" inert={!isExpanded ? true : undefined}>
                    <Exercise isExpanded={isExpanded} />
                  </div>
                  {!isExpanded && (
                    <button
                      className="archive-window-launch"
                      type="button"
                      aria-label={`Mở bài ${current?.number}: ${current?.title}`}
                      onPointerEnter={moveCursorLabel}
                      onPointerMove={moveCursorLabel}
                      onPointerLeave={hideCursorLabel}
                      onPointerCancel={hideCursorLabel}
                      onClick={() => {
                        hideCursorLabel()
                        setExpanded(true)
                      }}
                    />
                  )}
                </div>
                <p className="archive-module-note" hidden={isExpanded}>
                  <span>{current?.number} / INTERACTIVE APPLICATION</span>
                  <span>APPLICATION PREVIEW / {current?.number}</span>
                </p>
              </section>
            ) : (
              <section className="archive-module-panel archive-module-notfound" ref={clearingRef}>
                <p className="archive-label">ARCHIVE / 404</p>
                <h1>Không tìm thấy bài tập<span>.</span></h1>
                <a href="#/">← Về danh sách bài</a>
              </section>
            )}
          </main>

          <footer className="exercise-footer" hidden={isExpanded}>
            <span>501250255 / LƯU ĐỨC HOÀNG</span>
            <span>REACT LEARNING ARCHIVE</span>
          </footer>
        </div>
      )}
      {Exercise && !isExpanded && (
        <div key={`cursor:${route}`} ref={cursorLabelRef} className="archive-cursor-label" aria-hidden="true">
          <span className="archive-cursor-chip">
            <span>View</span>
            <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
              <path d="M4 12 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
            </svg>
          </span>
        </div>
      )}
    </div>
  )
}
