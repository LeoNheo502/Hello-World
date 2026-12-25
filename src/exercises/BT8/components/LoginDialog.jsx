import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export default function LoginDialog({ profile, reserved, onLogin, onClose }) {
  const [name, setName] = useState(profile.name)
  const [handle, setHandle] = useState(profile.handle)
  const [error, setError] = useState('')
  const dialogRef = useRef(null)
  const nameRef = useRef(null)

  useEffect(() => {
    nameRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const controls = dialogRef.current?.querySelectorAll('input, button')
      if (!controls?.length) return
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [onClose])

  function submit(event) {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanHandle = handle.trim().toLowerCase()
    if (cleanName.length < 2) return setError('Tên hiển thị cần ít nhất 2 ký tự.')
    if (!/^[a-z0-9_]{3,24}$/.test(cleanHandle)) {
      return setError('Tên u/ cần 3–24 chữ cái không dấu, số hoặc dấu gạch dưới.')
    }
    if (cleanHandle !== profile.handle && reserved.has(cleanHandle)) {
      return setError('Tên u/ này đã có người sử dụng.')
    }
    onLogin({ ...profile, name: cleanName, handle: cleanHandle })
  }

  return createPortal(
    <div
      className="bt8-login-backdrop"
      onClick={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        ref={dialogRef}
        className="bt8-login-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bt8-login-title"
        aria-describedby="bt8-login-description"
      >
        <div className="bt8-login-bar">
          <span>LETTERS SOCIAL / SIGN IN</span>
          <button type="button" aria-label="Đóng đăng nhập" onClick={onClose}>×</button>
        </div>
        <form onSubmit={submit} noValidate>
          <h2 id="bt8-login-title">Đăng nhập</h2>
          <p id="bt8-login-description">
            Đọc bảng tin không cần tài khoản. Đăng nhập demo để thích, trả lời hoặc đăng bài.
          </p>
          <label>
            Tên hiển thị
            <input
              ref={nameRef}
              value={name}
              maxLength={50}
              autoComplete="name"
              onChange={event => { setName(event.target.value); setError('') }}
            />
          </label>
          <label>
            Tên người dùng (u/)
            <input
              value={handle}
              maxLength={24}
              autoComplete="username"
              onChange={event => { setHandle(event.target.value); setError('') }}
            />
          </label>
          {error && <p className="bt8-login-error" role="alert">{error}</p>}
          <div className="bt8-login-actions">
            <button type="button" className="bt8-login-cancel" onClick={onClose}>Tiếp tục với tư cách khách</button>
            <button type="submit">Vào bảng tin</button>
          </div>
          <small>Phiên demo và hồ sơ chỉ được lưu trên trình duyệt này; không có mật khẩu hay máy chủ xác thực.</small>
        </form>
      </section>
    </div>,
    document.body
  )
}
