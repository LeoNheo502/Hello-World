import './LandingPage.css'

export default function LandingPage({ exercises, panelRef }) {
  return (
    <main className="landing-page">
      <div className="landing-page__content">
        <section ref={panelRef} className="archive-panel" aria-labelledby="archive-title">
          <p className="archive-label">501250255 / LEARNING ARCHIVE</p>
          <h1 id="archive-title">Ứng dụng Web<span>.</span></h1>
          <p className="archive-intro">Lưu Đức Hoàng · React Application</p>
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
