import { useRef } from 'react'
import ForestCanvas from '../ForestCanvas/ForestCanvas'
import './LandingPage.css'

export default function LandingPage({ exercises }) {
  const panelRef = useRef(null)
  return (
    <main className="landing-page">
      <ForestCanvas clearingRef={panelRef} />
      <div className="landing-page__content">
        <section ref={panelRef} className="archive-panel" aria-labelledby="archive-title">
          <p className="archive-label">MĐ501274 / LEARNING ARCHIVE</p>
          <h1 id="archive-title">Ứng dụng Web<span>.</span></h1>
          <p className="archive-intro">Lưu Đức Hoàng · React & Vite</p>
          <nav className="archive-list" aria-label="Danh sách bài thực hành">
            {exercises.map(item => (
              <a key={item.id} href={`#/${item.id}`} className="archive-link">
                <span className="archive-number">{item.number}</span>
                <span><strong>{item.title}</strong><small>{item.description}</small></span>
                <span className="archive-arrow" aria-hidden="true">↗</span>
              </a>
            ))}
          </nav>
          <p className="archive-note">SELECT AN EXERCISE / {String(exercises.length).padStart(2, '0')} AVAILABLE</p>
        </section>
      </div>
    </main>
  )
}
