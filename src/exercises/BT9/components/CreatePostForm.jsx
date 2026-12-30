import { useRef, useState } from 'react'
import { formatLocation } from '../lib/location'

const MAX_CONTENT_LENGTH = 250
const MAX_IMAGE_SIZE = 3 * 1024 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_SAVED_IMAGE_LENGTH = 240000 // ~175 KB after base64 decoding

// Compress larger uploads to fit the browser's limited localStorage quota.
// Large GIFs become a static JPEG preview; small GIFs are kept as-is.
function prepareImageForStorage(dataUrl) {
  if (dataUrl.length <= MAX_SAVED_IMAGE_LENGTH) return Promise.resolve(dataUrl)
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onerror = () => reject(new Error('Không thể xử lý ảnh này.'))
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Không thể nén ảnh.')
        const longest = Math.max(image.naturalWidth, image.naturalHeight)
        let maxDimension = 1100
        let quality = 0.82
        for (let attempt = 0; attempt < 8; attempt += 1) {
          const scale = Math.min(1, maxDimension / longest)
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
          context.fillStyle = '#f3eee2'
          context.fillRect(0, 0, canvas.width, canvas.height)
          context.drawImage(image, 0, 0, canvas.width, canvas.height)
          const result = canvas.toDataURL('image/jpeg', quality)
          if (result.length <= MAX_SAVED_IMAGE_LENGTH) return resolve(result)
          maxDimension *= 0.76
          quality = Math.max(0.46, quality - 0.07)
        }
        reject(new Error('Ảnh quá phức tạp để lưu cục bộ. Hãy chọn ảnh khác.'))
      } catch (error) { reject(error) }
    }
    image.src = dataUrl
  })
}

function sanitizeText(rawText) {
  return rawText.replace(/<[^>]*>/g, '').replace(/[ \t]+/g, ' ').trim()
}

function validateForm(author, content) {
  const errors = {}
  if (!author) errors.author = 'Vui lòng nhập tên tác giả.'
  else if (author.length < 2) errors.author = 'Tên tác giả phải có ít nhất 2 ký tự.'
  if (!content) errors.content = 'Nội dung bài viết không được để trống.'
  else if (content.length < 5) errors.content = 'Nội dung cần tối thiểu 5 ký tự.'
  else if (content.length > MAX_CONTENT_LENGTH) errors.content = 'Nội dung không được vượt quá 250 ký tự.'
  return errors
}

export default function CreatePostForm({ onAddPost, sending, location, onPickLocation, onRemoveLocation }) {
  const [author, setAuthor] = useState('')
  const [topic, setTopic] = useState('React')
  const [content, setContent] = useState('')
  const [image, setImage] = useState(null)
  const [reading, setReading] = useState(false)
  const [errors, setErrors] = useState({})
  const fileInput = useRef(null)
  const selectionId = useRef(0)

  function handleImageChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const requestId = ++selectionId.current
    if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE) {
      setErrors(prev => ({ ...prev, image: 'Chỉ nhận JPG, PNG, WebP hoặc GIF tối đa 3 MB.' }))
      setImage(null)
      setReading(false)
      event.target.value = ''
      return
    }
    setErrors(prev => ({ ...prev, image: '' }))
    setReading(true)
    const reader = new FileReader()
    reader.onload = async () => {
      if (requestId !== selectionId.current) return
      try {
        const src = await prepareImageForStorage(String(reader.result))
        if (requestId !== selectionId.current) return
        setImage({ src, name: file.name })
      } catch {
        if (requestId !== selectionId.current) return
        setImage(null)
        setErrors(prev => ({ ...prev, image: 'Không thể nén ảnh để lưu. Hãy chọn ảnh khác.' }))
      } finally {
        if (requestId === selectionId.current) setReading(false)
      }
    }
    reader.onerror = () => {
      if (requestId !== selectionId.current) return
      setErrors(prev => ({ ...prev, image: 'Không đọc được ảnh. Hãy chọn ảnh khác.' }))
      setReading(false)
    }
    reader.readAsDataURL(file)
  }

  function removeImage() {
    selectionId.current += 1
    setImage(null)
    setReading(false)
    setErrors(prev => ({ ...prev, image: '' }))
    if (fileInput.current) fileInput.current.value = ''
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const cleanAuthor = sanitizeText(author)
    const cleanContent = sanitizeText(content)
    const nextErrors = validateForm(cleanAuthor, cleanContent)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length || reading || sending) return
    const success = await onAddPost({ author: cleanAuthor, topic, content: cleanContent, ...(image ? { image: image.src, imageAlt: `Ảnh do ${cleanAuthor} đính kèm` } : {}) })
    if (!success) return
    setAuthor('')
    setTopic('React')
    setContent('')
    removeImage()
  }

  return (
    <section className="bt6-form-card">
      <div className="bt6-card-title">
        <div>
          <span className="bt6-section-eyebrow">NEW THREAD / TẠO BÀI VIẾT</span>
          <h2>Đăng bài lên bảng tin</h2>
        </div>
      </div>
      <form className="bt6-form" onSubmit={handleSubmit} noValidate>
        <fieldset disabled={sending} className="bt8-fields">
        <div className="bt6-form-row">
          <div className="bt6-field">
            <label htmlFor="bt6-author">Tên tác giả</label>
            <input id="bt6-author" value={author} placeholder="Nhập họ tên của bạn..." aria-invalid={!!errors.author} aria-describedby={errors.author ? 'bt6-author-error' : undefined} onChange={event => { setAuthor(event.target.value); setErrors(prev => ({ ...prev, author: '' })) }} />
            {errors.author && <small id="bt6-author-error" className="bt6-error" role="alert">{errors.author}</small>}
          </div>
          <div className="bt6-field">
            <label htmlFor="bt6-topic">Chủ đề</label>
            <select id="bt6-topic" value={topic} onChange={event => setTopic(event.target.value)}>
              {['React', 'JavaScript', 'UI/UX', 'Chia sẻ học tập', 'Công nghệ'].map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>
        <div className="bt6-field">
          <label htmlFor="bt6-content">Nội dung bài viết <span className={content.length > MAX_CONTENT_LENGTH ? 'bt6-error' : 'bt6-counter'}>{content.length}/{MAX_CONTENT_LENGTH}</span></label>
          <textarea id="bt6-content" rows={4} value={content} placeholder="Bạn đang nghĩ gì về buổi học hôm nay?" aria-invalid={!!errors.content} aria-describedby={errors.content ? 'bt6-content-error' : undefined} onChange={event => { setContent(event.target.value); setErrors(prev => ({ ...prev, content: '' })) }} />
          {errors.content && <small id="bt6-content-error" className="bt6-error" role="alert">{errors.content}</small>}
        </div>

        <div className="bt6-image-upload">
          <label htmlFor="bt6-image">Ảnh đính kèm <span>(không bắt buộc · tối đa 3 MB)</span></label>
          <input id="bt6-image" ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleImageChange} aria-describedby="bt6-image-hint" />
          <small id="bt6-image-hint">JPG, PNG, WebP hoặc GIF — ảnh lớn sẽ được nén để lưu trên trình duyệt này (GIF lớn thành ảnh tĩnh).</small>
          {errors.image && <small className="bt6-error" role="alert">{errors.image}</small>}
          {reading && <small role="status">Đang đọc ảnh...</small>}
          {image && (
            <figure className="bt6-image-preview">
              <img src={image.src} alt="Xem trước ảnh sắp đăng" />
              <figcaption><span title={image.name}>{image.name}</span><button className="bt6-secondary" type="button" onClick={removeImage}>Bỏ ảnh</button></figcaption>
            </figure>
          )}
        </div>
        <div className="bt9-location-field">
          <div><strong>Vị trí đính kèm</strong> <small>(không bắt buộc)</small></div>
          <p>{location ? formatLocation(location) : 'Chưa chọn vị trí. Chọn một điểm trên bản đồ ở cuối trang.'}</p>
          <div className="bt9-location-actions">
            <button type="button" className="bt6-secondary" onClick={onPickLocation}>{location ? 'Đổi vị trí' : 'Chọn vị trí ↘'}</button>
            {location && <button type="button" className="bt6-secondary" onClick={onRemoveLocation}>Bỏ vị trí</button>}
          </div>
          <small>Tọa độ chỉ được lưu cùng bài đăng khi bạn xác nhận và đăng bài.</small>
        </div>
        <div className="bt6-form-submit">
          <span>Tên và nội dung bắt buộc · Ảnh không bắt buộc</span>
          <button type="submit" disabled={reading || sending}>{sending ? 'Đang gửi…' : 'Đăng bài'}</button>
        </div>
        </fieldset>
      </form>
    </section>
  )
}
