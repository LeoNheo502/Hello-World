import { useState } from 'react'

export default function Account({ profile, onSave, onCancel, reserved }) {
  const [draft, setDraft] = useState(profile)
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)

  async function uploadBanner(event) {
    const file = event.target.files[0]
    if (!file) return
    event.target.value = ''
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 3 * 1024 * 1024) {
      return setError('Chọn ảnh JPG, PNG hoặc WebP tối đa 3 MB.')
    }
    setReading(true)
    setError('')
    try {
      const image = await createImageBitmap(file)
      const canvas = document.createElement('canvas')
      canvas.width = 1408
      canvas.height = 256
      const scale = Math.max(canvas.width / image.width, canvas.height / image.height)
      const width = image.width * scale
      const height = image.height * scale
      canvas.getContext('2d').drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height)
      image.close()
      const banner = canvas.toDataURL('image/jpeg', 0.87)
      setDraft(current => ({ ...current, banner }))
    } catch {
      setError('Không thể đọc ảnh. Hãy chọn một ảnh khác.')
    } finally {
      setReading(false)
    }
  }

  function update(event) {
    setDraft({ ...draft, [event.target.name]: event.target.value })
    setError('')
  }

  function submit(event) {
    event.preventDefault()
    if (reading) return
    const name = draft.name.trim()
    const handle = draft.handle.trim().toLowerCase()
    if (name.length < 2) return setError('Tên hiển thị cần ít nhất 2 ký tự.')
    if (!/^[a-z0-9_]{3,24}$/.test(handle)) return setError('Tên u/ cần 3–24 chữ cái không dấu, số hoặc dấu gạch dưới.')
    if (reserved.has(handle)) return setError('Tên u/ này đã có người sử dụng.')
    onSave({ ...draft, name, handle, bio: draft.bio.trim() })
  }

  return (
    <form className="bt7-account" onSubmit={submit}>
      <h2>Hồ sơ cá nhân</h2>
      <label>Tên hiển thị<input name="name" value={draft.name} onChange={update} maxLength={50} /></label>
      <label>Tên người dùng (u/)<input name="handle" value={draft.handle} onChange={update} maxLength={24} /></label>
      <label className="bt7-wide">Giới thiệu<input name="bio" value={draft.bio} onChange={update} maxLength={120} /></label>
      <fieldset disabled={reading} className="bt7-wide">
        <legend>Banner hồ sơ</legend>
        {[['sunset','Hoàng hôn'],['dawn','Bình minh'],['night','Đêm xanh']].map(([value, label]) => (
          <label key={value}><input type="radio" name="banner" checked={draft.banner === value} value={value} onChange={update} /> {label}</label>
        ))}
        <label className="bt7-upload">Ảnh riêng · JPG, PNG, WebP · tối đa 3 MB
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadBanner} />
        </label>
        {reading && <small role="status">Đang xử lý ảnh…</small>}
        {draft.banner.startsWith('data:image/jpeg;base64,') && <img className="bt7-banner" src={draft.banner} alt="Xem trước banner" />}
      </fieldset>
      <small className="bt7-wide">Hồ sơ và bài viết chỉ lưu trên trình duyệt này.</small>
      {error && <span role="alert" className="bt6-error bt7-wide">{error}</span>}
      <button type="button" className="bt6-secondary" onClick={onCancel}>Hủy</button>
      <button type="submit" disabled={reading}>Lưu hồ sơ</button>
    </form>
  )
}
