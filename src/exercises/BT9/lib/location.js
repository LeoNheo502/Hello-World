// Location is optional and stored only with a confirmed local post.
export function normalizeLocation(value) {
  if (!value || !Number.isFinite(value.lng) || !Number.isFinite(value.lat) || Math.abs(value.lat) > 90) return null
  const lng = ((value.lng + 180) % 360 + 360) % 360 - 180
  return { lng: Number(lng.toFixed(5)), lat: Number(value.lat.toFixed(5)) }
}
export const formatLocation = point => `${point.lat.toFixed(5)}°, ${point.lng.toFixed(5)}°`
