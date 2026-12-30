import { useEffect, useRef, useState } from 'react'
import MapView from './MapView'

const HCM = { lng: 106.7009, lat: 10.7769 }

export default function Footer({ active, onTop, onTopic, topics }) {
  const mapSlot = useRef(null)
  const [showMap, setShowMap] = useState(true)
  const [nearby, setNearby] = useState(false)
  const [location, setLocation] = useState(null)
  const token = (import.meta.env.VITE_MAPBOX_TOKEN || '').trim()
  const validToken = /^pk\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)

  // The inert archive preview must never start a WebGL map or request GPS.
  useEffect(() => {
    if (!active || !showMap) {
      setNearby(false)
      return
    }
    if (!validToken || !mapSlot.current) return
    if (!('IntersectionObserver' in window)) {
      setNearby(true)
      return
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setNearby(true)
        observer.disconnect()
      }
    }, { rootMargin: '120px' })
    observer.observe(mapSlot.current)
    return () => observer.disconnect()
  }, [active, showMap, validToken])

  const point = location || HCM
  return (
    <footer className="bt9-footer" aria-label="Footer Letters Social Mini">
      <div className="bt9-footer-bar">
        <button type="button" onClick={onTop}>[Top]</button>
        <span>LETTERS / BOARD 4.1</span>
        <button type="button" aria-controls="bt9-map-panel" aria-expanded={showMap}
          onClick={() => setShowMap(value => !value)}>
          [{showMap ? 'Ẩn bản đồ' : 'Hiện bản đồ'}]
        </button>
      </div>
      <div className={`bt9-footer-grid${showMap ? '' : ' bt9-footer-grid--closed'}`}>
        <div className="bt9-footer-info">
          <span className="bt9-footer-kicker">LEARNING ARCHIVE / 09</span>
          <h2>Letters Social Mini<span>.</span></h2>
          <p className="bt9-footer-description">Diễn đàn thực hành dành cho việc học và chia sẻ kiến thức.</p>
          <div className="bt9-footer-details">
            <div><strong>Môn học</strong><span>Ứng dụng Web</span></div>
            <div><strong>Phiên bản</strong><span>4.1 · React &amp; REST API</span></div>
          </div>
          <h3>Chủ đề bảng tin</h3>
          <nav className="bt9-footer-links" aria-label="Điều hướng nhanh theo chủ đề">
            {[...new Set(['Tất cả', ...topics, 'Công nghệ'])].map(topic => (
              <button type="button" key={topic} onClick={() => onTopic(topic)}>{topic}</button>
            ))}
          </nav>
          <p className="bt9-footer-privacy">GPS chỉ được kích hoạt khi bạn bấm nút định vị. Tọa độ không lưu vào tài khoản hoặc bài đăng.</p>
        </div>
        {showMap && (
          <section id="bt9-map-panel" className="bt9-map-panel" aria-label="Bản đồ cộng đồng">
            <div className="bt9-map-heading">
              <h2>Bản đồ cộng đồng</h2><span>MAPBOX / GPS</span>
            </div>
            <div className="bt9-map-slot" ref={mapSlot}>
              {!validToken ? (
                <div className="bt9-map-placeholder" role="status">
                  <strong>Chưa cấu hình Mapbox</strong>
                  <span>Đặt VITE_MAPBOX_TOKEN trong file Hello-World/.env.local (cùng cấp package.json), rồi khởi động lại Vite.</span>
                </div>
              ) : active && nearby ? (
                <MapView token={token} initialLocation={point} onLocationChange={setLocation} />
              ) : (
                <div className="bt9-map-placeholder" role="status">
                  <strong>Mapbox · TP. Hồ Chí Minh</strong>
                  <span>{active ? 'Bản đồ sẽ tải khi cuộn đến đây.' : 'Mở ứng dụng để tương tác với bản đồ.'}</span>
                </div>
              )}
            </div>
            <div className="bt9-map-meta" aria-live="polite">
              <span>{location ? 'Vị trí đã chọn' : 'Tâm bản đồ mặc định'}</span>
              <strong>Lat {point.lat.toFixed(5)}° · Lng {point.lng.toFixed(5)}°</strong>
            </div>
            <p className="bt9-map-note">Chọn vị trí trên bản đồ, tìm địa điểm hoặc dùng nút GPS.</p>
          </section>
        )}
      </div>
      <div className="bt9-footer-bottom">
        <p>© 2026 Letters Social Mini · BT09</p>
        <p>React / Mapbox GL JS</p>
      </div>
    </footer>
  )
}
