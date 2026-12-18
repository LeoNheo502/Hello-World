import { useRef, useState } from 'react'

export default function Footer() {
  const feedbackRef = useRef(null)
  const [notice, setNotice] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const value = feedbackRef.current.value.trim()
    if (!value) {
      setNotice('Vui lòng nhập góp ý trước khi gửi.')
      return
    }
    setNotice(`Đã ghi nhận góp ý: "${value}" (minh họa tại máy).`)
    feedbackRef.current.value = ''
  }

  return (
    <footer className="bt6-footer">
      <form className="bt6-feedback" onSubmit={handleSubmit}>
        <label htmlFor="bt6-feedback">Góp ý nhanh cho lớp học</label>
        <div className="bt6-feedback-row">
          <input id="bt6-feedback" ref={feedbackRef} placeholder="Nhập góp ý..." />
          <button type="submit">Gửi góp ý</button>
        </div>
        <p role="status">{notice}</p>
      </form>
      <p>© 2026 | Letters Social Mini</p>
    </footer>
  )
}
