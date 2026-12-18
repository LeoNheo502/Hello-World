import { useRef, useState } from 'react'

// Buổi 6: Uncontrolled Form — only read the DOM fields when the user submits.
// This is a LOCAL demo inbox, not a real support ticket or server submission.
export default function BoardFeedback() {
  const typeRef = useRef(null)
  const messageRef = useRef(null)
  const [entries, setEntries] = useState([])
  const [notice, setNotice] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const message = messageRef.current.value.replace(/<[^>]*>/g, '').replace(/[ \t]+/g, ' ').trim()

    if (message.length < 5) {
      setNotice('Vui lòng nhập góp ý có ít nhất 5 ký tự.')
      return
    }

    const entry = { id: Date.now(), type: typeRef.current.value, message }
    setEntries(previous => [entry, ...previous])
    setNotice('Đã ghi nhận phản hồi trong phiên này. Chưa gửi tới máy chủ.')
    messageRef.current.value = ''
  }

  return (
    <details className="bt6-board-feedback">
      <summary>Góp ý / Báo lỗi bảng tin <span>PHẢN HỒI VỀ ỨNG DỤNG</span></summary>
      <div className="bt6-feedback-body">
        <p className="bt6-feedback-hint">Bạn có thể góp ý giao diện hoặc báo lỗi cho bản demo. Phản hồi chỉ lưu tạm trong trang này.</p>
        <form className="bt6-feedback-form" onSubmit={handleSubmit} noValidate>
          <label className="bt6-feedback-type" htmlFor="bt6-feedback-type">
            Loại phản hồi
            <select id="bt6-feedback-type" ref={typeRef} defaultValue="Góp ý giao diện">
              <option>Góp ý giao diện</option>
              <option>Báo lỗi</option>
              <option>Đề xuất tính năng</option>
            </select>
          </label>
          <label className="bt6-feedback-message" htmlFor="bt6-feedback-message">
            Nội dung
            <textarea id="bt6-feedback-message" ref={messageRef} rows={3} placeholder="Ví dụ: Bộ lọc chủ đề nên hiển thị số lượng bài..." />
          </label>
          <div className="bt6-feedback-submit"><button type="submit">Ghi nhận phản hồi</button></div>
        </form>
        {notice && <p className="bt6-feedback-notice" role="status">{notice}</p>}
        {entries.length > 0 && (
          <div className="bt6-feedback-history">
            <h3>Phản hồi trong phiên ({entries.length})</h3>
            <ul>
              {entries.map(entry => (
                <li key={entry.id}><strong>{entry.type}</strong><span>{entry.message}</span></li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </details>
  )
}
