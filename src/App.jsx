import { useState } from 'react'
import './App.css'

const learningPath = [
  {
    id: 'foundations',
    number: '01',
    title: 'Nền tảng giao diện',
    detail: 'HTML ngữ nghĩa · CSS hiện đại · Responsive',
    tone: 'blue',
  },
  {
    id: 'javascript',
    number: '02',
    title: 'JavaScript thực hành',
    detail: 'ES modules · DOM · Làm việc với dữ liệu',
    tone: 'yellow',
  },
  {
    id: 'react',
    number: '03',
    title: 'Xây dựng với React',
    detail: 'Component · Hooks · Tư duy giao diện',
    tone: 'coral',
  },
  {
    id: 'shipping',
    number: '04',
    title: 'Đưa sản phẩm lên mạng',
    detail: 'Git · Vite · Triển khai dự án',
    tone: 'green',
  },
]

const resources = [
  {
    title: 'MDN Web Docs',
    detail: 'Tra cứu nền tảng web',
    url: 'https://developer.mozilla.org/vi/',
    mark: 'M',
    tone: 'resource-blue',
  },
  {
    title: 'React',
    detail: 'Tài liệu chính thức',
    url: 'https://react.dev/',
    mark: 'R',
    tone: 'resource-coral',
  },
  {
    title: 'Vite',
    detail: 'Công cụ phát triển',
    url: 'https://vite.dev/',
    mark: 'V',
    tone: 'resource-yellow',
  },
  {
    title: 'GitHub',
    detail: 'Lưu trữ dự án',
    url: 'https://github.com/',
    mark: 'G',
    tone: 'resource-green',
  },
]

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M4.25 10h11.5m-4.5-4.5 4.5 4.5-4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function App() {
  const [completed, setCompleted] = useState(
    () => new Set(['foundations', 'javascript']),
  )
  const finishedCount = completed.size
  const progress = Math.round((finishedCount / learningPath.length) * 100)

  function toggleModule(id) {
    setCompleted((current) => {
      const next = new Set(current)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <main className="page-shell">
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="Lưu Đức Hoàng, về đầu trang">
          <span className="wordmark-icon">LH</span>
          <span>LUUDUCHOANG</span>
        </a>
        <nav className="site-nav" aria-label="Điều hướng chính">
          <a href="#lo-trinh">Lộ trình</a>
          <a href="#tai-nguyen">Tài nguyên</a>
          <span className="status-label">
            <span className="status-dot" />
            Đang học mỗi ngày
          </span>
        </nav>
      </header>

      <section className="intro" id="home">
        <div className="intro-copy">
          <p className="eyebrow"><span /> KHÔNG GIAN HỌC TẬP CÁ NHÂN</p>
          <h1>
            Chào bạn,
            <br />
            mình là <span>Lưu Đức Hoàng.</span>
          </h1>
          <p className="intro-description">
            Mình đang học cách biến những dòng code thành trải nghiệm web hữu
            ích. Đây là nơi mình ghi lại hành trình và những điều muốn khám phá
            tiếp theo.
          </p>
          <a className="primary-link" href="#lo-trinh">
            Xem lộ trình <ArrowIcon />
          </a>
        </div>
        <div className="intro-art" aria-label="Minh họa các lớp giao diện web" role="img">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-card">
            <span className="art-card-top"><i /><i /><i /></span>
            <span className="art-code-line line-long" />
            <span className="art-code-line line-short" />
            <span className="art-code-line line-mid" />
            <span className="art-avatar">LH</span>
          </div>
          <span className="art-tag tag-html">{"<html />"}</span>
          <span className="art-tag tag-css">{"{ style }"}</span>
          <span className="art-spark spark-one">✳</span>
          <span className="art-spark spark-two">✦</span>
        </div>
      </section>

      <section className="learning-section" id="lo-trinh">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ĐI TỪNG BƯỚC NHỎ</p>
            <h2>Lộ trình của mình</h2>
          </div>
          <p className="section-note">
            Chọn một mục để cập nhật tiến độ học tập.
          </p>
        </div>

        <div className="learning-layout">
          <div className="module-list" aria-label="Các chủ đề đang học">
            {learningPath.map((module) => {
              const isComplete = completed.has(module.id)
              return (
                <button
                  className={`module-card tone-${module.tone}${isComplete ? ' is-complete' : ''}`}
                  key={module.id}
                  type="button"
                  aria-pressed={isComplete}
                  onClick={() => toggleModule(module.id)}
                >
                  <span className="module-number">{module.number}</span>
                  <span className="module-copy">
                    <strong>{module.title}</strong>
                    <small>{module.detail}</small>
                  </span>
                  <span className="module-check" aria-hidden="true">
                    {isComplete ? '✓' : '+'}
                  </span>
                </button>
              )
            })}
          </div>

          <aside className="progress-card" aria-live="polite">
            <div className="progress-card-top">
              <span className="progress-kicker">TIẾN ĐỘ HIỆN TẠI</span>
              <span className="progress-symbol">↗</span>
            </div>
            <p className="progress-number">{progress}<span>%</span></p>
            <p className="progress-description">
              {finishedCount} trên {learningPath.length} chặng đã hoàn thành
            </p>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Tiến độ lộ trình"
              aria-valuenow={progress}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <span style={{ width: `${progress}%` }} />
            </div>
            <p className="progress-footnote">
              Cứ đều đặn mỗi ngày, rồi sẽ tới đích.
            </p>
          </aside>
        </div>
      </section>

      <section className="resources-section" id="tai-nguyen">
        <div className="section-heading resource-heading">
          <div>
            <p className="eyebrow">CÔNG CỤ ĐỒNG HÀNH</p>
            <h2>Góc tài nguyên</h2>
          </div>
          <p className="section-note">
            Một vài nơi hữu ích để học và tra cứu.
          </p>
        </div>
        <div className="resource-grid">
          {resources.map((resource) => (
            <a
              className="resource-card"
              href={resource.url}
              key={resource.title}
              target="_blank"
              rel="noreferrer"
            >
              <span className={`resource-mark ${resource.tone}`}>
                {resource.mark}
              </span>
              <span className="resource-copy">
                <strong>{resource.title}</strong>
                <small>{resource.detail}</small>
              </span>
              <span className="resource-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <span>LUUDUCHOANG <span className="footer-dot">•</span> HỌC VÀ LÀM</span>
        <span>Được xây dựng bằng sự tò mò.</span>
      </footer>
    </main>
  )
}

export default App
