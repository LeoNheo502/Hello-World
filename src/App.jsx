import { useEffect, useState } from 'react'
import LandingPage from './components/LandingPage/LandingPage'
import Exercise3 from './exercises/BT3/Exercise3'
import Exercise4 from './exercises/BT4/Exercise4'
import Exercise5 from './exercises/BT5/Exercise5'
import { exercises } from './exercises/catalog'
import './App.css'

const pages = { bt3: Exercise3, bt4: Exercise4, bt5: Exercise5 }
const getRoute = () => window.location.hash.replace(/^#\/?/, '').replace(/\/$/, '')

export default function App() {
  const [route, setRoute] = useState(getRoute)

  useEffect(() => {
    const onChange = () => setRoute(getRoute())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  useEffect(() => {
    // BT05 owns document.title to demonstrate useEffect.
    if (route === 'bt5') return
    const exercise = exercises.find(item => item.id === route)
    document.title = exercise ? `BT${exercise.number} | Ứng dụng Web` : 'Ứng dụng Web | Learning Archive'
  }, [route])

  const Exercise = Object.hasOwn(pages, route) ? pages[route] : null
  if (!route) return <LandingPage exercises={exercises} />

  const index = exercises.findIndex(item => item.id === route)
  const current = exercises[index]
  const previous = index > 0 ? exercises[index - 1] : null
  const next = index >= 0 ? exercises[index + 1] : null

  return (
    <div className="exercise-shell" key={route}>
      <header className="exercise-header">
        <a className="archive-home" href="#/" aria-label="Về trang chủ">← <span>Ứng dụng Web</span></a>
        <span className="exercise-current">{current ? `Bài ${current.number}` : 'Bài tập'}</span>
        <nav className="exercise-pagination" aria-label="Điều hướng bài tập">
          {previous ? <a href={`#/${previous.id}`} aria-label={`Bài trước: ${previous.number}`} title={`Bài ${previous.number}`}>←</a> : <span className="nav-disabled" aria-disabled="true" aria-label="Không có bài trước">←</span>}
          {next ? <a href={`#/${next.id}`} aria-label={`Bài tiếp theo: ${next.number}`} title={`Bài ${next.number}`}>→</a> : <span className="nav-disabled" aria-disabled="true" aria-label="Không có bài tiếp theo">→</span>}
        </nav>
      </header>
      <main className="exercise-content">
        {Exercise ? <Exercise /> : <section><h1>Không tìm thấy bài tập</h1><a href="#/">Về danh sách bài</a></section>}
      </main>
      <footer className="exercise-footer">MĐ501274 · React learning archive</footer>
    </div>
  )
}
