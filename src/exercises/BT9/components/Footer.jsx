import { useEffect, useRef, useState } from 'react'
import MapView from './MapView'
import { normalizeLocation } from '../lib/location'

const HCM = { lng: 106.7009, lat: 10.7769 }

export default function Footer({ active, onTop, onTopic, onHome, topics, request, onConfirmLocation, onCancelLocation }) {
  const mapSlot = useRef(null)
  const footerRef = useRef(null)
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

  useEffect(() => {
    if (!active || !request) return
    setShowMap(true)
    setNearby(true)
    setLocation(request.point)
    const frame = requestAnimationFrame(() => footerRef.current?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [active, request])

  const point = location || HCM
  const choosing = request?.mode === 'pick' 
  return (
    <footer ref={footerRef} className="bt9-footer" aria-label="Footer Letters Social Mini">
      <div className="bt9-footer-bar">
        <div className="bt9-footer-navigation"><button type="button" onClick={onTop}>[Top]</button><button type="button" onClick={onHome}>[Home]</button></div>
        <span>LETTERS / BOARD 4.1</span>
        <button type="button" aria-controls="bt9-map-panel" aria-expanded={showMap}
          onClick={() => setShowMap(value => !value)} disabled={choosing}>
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
          <p className="bt9-footer-privacy">GPS chỉ được kích hoạt khi bạn bấm nút định vị. Tọa độ chỉ lưu cùng bài đăng nếu bạn chủ động xác nhận đính kèm; không lưu vào hồ sơ.</p>
        </div>
        {showMap && (
          <section id="bt9-map-panel" className="bt9-map-panel" aria-label="Bản đồ cộng đồng">
            <div className="bt9-map-heading">
              <h2>{choosing ? 'Chọn vị trí cho bài đăng' : 'Bản đồ cộng đồng'}</h2><span>MAPBOX / GPS</span>
            </div>
            <div className="bt9-map-slot" ref={mapSlot}>
              {!validToken ? (
                <div className="bt9-map-placeholder" role="status">
                  <strong>Chưa cấu hình Mapbox</strong>
                  <span>Đặt VITE_MAPBOX_TOKEN trong file Hello-World/.env.local (cùng cấp package.json), rồi khởi động lại Vite.</span>
                </div>
              ) : active && nearby ? (
                <MapView token={token} initialLocation={point} focusRequest={request} onLocationChange={value => setLocation(normalizeLocation(value))} />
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
            {choosing && <div className="bt9-map-pick">
              <p>{location ? 'Xác nhận tọa độ này để gắn vào bài đăng.' : 'Hãy chọn một điểm hoặc tìm địa điểm trước khi xác nhận.'}</p>
              <div className="bt9-location-actions">
                <button type="button" className="bt6-secondary" onClick={onCancelLocation}>Hủy · về bài đăng</button>
                <button type="button" disabled={!location} onClick={() => onConfirmLocation(location)}>Dùng vị trí này ↑</button>
              </div>
            </div>}
          </section>
        )}
      </div>
      <div className="bt9-footer-bottom">
        <p>© 2026 Letters Social Mini · BT09</p>
        <div className="bt9-footer-credit">
          <p>React / Mapbox GL JS</p>
          <a className="bt9-project-github" href="https://github.com/LeoNheo502/Hello-World" target="_blank" rel="noopener noreferrer" aria-label="Repository GitHub của dự án Hello-World (mở tab mới)" title="Source code · Hello-World">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58 0-.29-.01-1.04-.02-2.04-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.49 5.93.43.37.82 1.1.82 2.22 0 1.6-.01 2.89-.01 3.28 0 .32.22.69.82.57C20.56 21.8 24 17.3 24 12 24 5.37 18.63 0 12 0Z"/></svg>
          </a>
        </div>
      </div>
    </footer>
  )
}
