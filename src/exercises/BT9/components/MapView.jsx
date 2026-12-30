import { useEffect, useRef, useState } from 'react'

// Only display safe error categories; raw API messages may contain access tokens.
function describeError(event) {
  const error = event?.error || event
  const code = Number(error?.status || error?.statusCode || error?.response?.status)
  const message = String(error?.message || '')
  const status = code || Number(message.match(/\b(401|403|429|5\d\d)\b/)?.[1])
  if (status === 401) return { fatal: true, text: 'HTTP 401 — Token không hợp lệ hoặc đã hết hiệu lực.' }
  if (status === 403) return { fatal: true, text: 'HTTP 403 — Mapbox từ chối truy cập. Kiểm tra quyền và hạn mức tài khoản.' }
  if (status === 429) return { fatal: true, text: 'HTTP 429 — Quá giới hạn request. Kiểm tra Usage trước khi thử lại.' }
  if (status >= 500) return { fatal: false, text: `HTTP ${status} — Dịch vụ Mapbox đang lỗi.` }
  if (/webgl|context lost/i.test(message)) return { fatal: true, text: 'WebGL không khả dụng. Thử mở bằng Chrome hoặc Edge bên ngoài VS Code.' }
  return { fatal: false, text: 'Không nhận được dữ liệu bản đồ. Kiểm tra Network trong DevTools.' }
}

// Loaded only when the footer is visible; no map code on the landing page.
export default function MapView({ token, initialLocation, onLocationChange }) {
  const containerRef = useRef(null)
  const callbackRef = useRef(onLocationChange)
  const initialRef = useRef(initialLocation)
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const [status, setStatus] = useState('Đang tải bản đồ…')
  const [failed, setFailed] = useState(false)
  const [interactionStatus, setInteractionStatus] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => { callbackRef.current = onLocationChange }, [onLocationChange])

  useEffect(() => {
    let cancelled = false
    let resizeObserver
    let map, marker, geocoder, geolocate
    let loaded = false
    let timeout
    let lastError
    let fatalError = false
    function report(message) { if (!cancelled) setStatus(message) }
    function select(lng, lat) {
      if (cancelled || !Number.isFinite(lng) || !Number.isFinite(lat)) return
      marker?.setLngLat([lng, lat])
      const point = { lng, lat }
      initialRef.current = point
      callbackRef.current?.(point)
      setInteractionStatus('')
    }
    function onClick(event) { select(event.lngLat.lng, event.lngLat.lat) }
    function onResult(event) {
      const center = event.result?.center || event.result?.geometry?.coordinates
      if (Array.isArray(center)) select(center[0], center[1])
    }
    function onLocate(event) { select(event.coords.longitude, event.coords.latitude) }
    function onLocateError() { if (!cancelled) setInteractionStatus('Không lấy được GPS. Kiểm tra quyền vị trí hoặc mở trang bằng trình duyệt bên ngoài VS Code.') }
    function onSearchError(event) { if (!cancelled) setInteractionStatus('Tìm kiếm: ' + describeError(event).text) }
    function onLoad() {
      loaded = true
      clearTimeout(timeout)
      if (!cancelled && !fatalError) { setFailed(false); setStatus('') }
    }
    function onMapError(event) {
      if (cancelled) return
      lastError = describeError(event)
      // An individual tile may fail temporarily; don't mark the whole map
      // as failed unless authorization is rejected or the map times out.
      if (lastError.fatal) {
        fatalError = true
        clearTimeout(timeout)
        report(lastError.text)
        setFailed(true)
      } else if (loaded && !fatalError) {
        report(lastError.text)
        setFailed(true)
      }
    }
    function dispose() {
      clearTimeout(timeout)
      resizeObserver?.disconnect()
      geocoder?.off('result', onResult)
      geocoder?.off('error', onSearchError)
      geolocate?.off('geolocate', onLocate)
      geolocate?.off('error', onLocateError)
      if (map) {
        map.off('click', onClick)
        map.off('load', onLoad)
        map.off('error', onMapError)
        marker?.remove()
        map.remove()
      }
      map = null; marker = null
      mapRef.current = null; markerRef.current = null
    }
    async function initialize() {
      try {
        setFailed(false)
        setInteractionStatus('')
        report('Đang tải bản đồ…')
        const [mapboxgl, { default: MapboxGeocoder }] = await Promise.all([
          import('mapbox-gl').then(m => { m.default.accessToken = token; return m.default }),
          import('@mapbox/mapbox-gl-geocoder'),
          import('mapbox-gl/dist/mapbox-gl.css'),
          import('@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css'),
        ])
        if (cancelled || !containerRef.current) return
        if (typeof mapboxgl.supported === 'function' && !mapboxgl.supported()) {
          throw new Error('WebGL unavailable')
        }
        const { lng, lat } = initialRef.current
        map = new mapboxgl.Map({
          container: containerRef.current,
          accessToken: token,
          style: 'mapbox://styles/mapbox/streets-v12',
          center: [lng, lat], zoom: 11,
          scrollZoom: false, // scrolling the forum must not accidentally zoom the map
          pitchWithRotate: false, dragRotate: false,
        })
        mapRef.current = map
        map.on('error', onMapError)
        map.on('load', onLoad)
        map.on('click', onClick)
        marker = new mapboxgl.Marker({ color: '#924227' }).setLngLat([lng, lat]).addTo(map)
        markerRef.current = marker
        map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right')
        geolocate = new mapboxgl.GeolocateControl({
          positionOptions: { enableHighAccuracy: false, timeout: 10000 },
          trackUserLocation: false, showUserLocation: false,
        })
        geolocate.on('geolocate', onLocate)
        geolocate.on('error', onLocateError)
        map.addControl(geolocate, 'top-right')
        geocoder = new MapboxGeocoder({
          accessToken: token, mapboxgl, marker: false,
          placeholder: 'Tìm địa điểm…', language: 'vi', countries: 'vn',
          proximity: { longitude: 106.7009, latitude: 10.7769 },
          collapsed: false, limit: 5, minLength: 3,
        })
        geocoder.on('result', onResult)
        geocoder.on('error', onSearchError)
        map.addControl(geocoder, 'top-left')
        if ('ResizeObserver' in window) {
          resizeObserver = new ResizeObserver(() => map?.resize())
          resizeObserver.observe(containerRef.current)
        }
        timeout = setTimeout(() => {
          if (!loaded && !fatalError && !cancelled) {
            report(lastError?.text || 'Quá thời gian tải bản đồ. Kiểm tra kết nối tới api.mapbox.com.')
            setFailed(true)
          }
        }, 25000)
      } catch (error) {
        if (cancelled) return
        dispose()
        setFailed(true)
        report(describeError(error).text)
      }
    }
    initialize()
    return () => { cancelled = true; dispose() }
  }, [token, attempt])

  return (
    <div className="bt9-map-view">
      <div ref={containerRef} className="bt9-map-canvas" aria-label="Bản đồ tương tác chọn vị trí" />
      {status && <div className="bt9-map-status" role="status">
        <span>{status}</span>
        {failed && <button type="button" onClick={() => setAttempt(n => n + 1)}>Thử lại</button>}
      </div>}
      {interactionStatus && <p className="bt9-map-interaction-status" role="status">{interactionStatus}</p>}
    </div>
  )
}
