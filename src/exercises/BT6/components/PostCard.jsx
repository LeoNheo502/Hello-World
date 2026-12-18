import { useRef, useState } from 'react'

const MAX_REPLY_LENGTH = 250

function sanitizeText(rawText) {
  return rawText.replace(/<[^>]*>/g, '').replace(/[ \t]+/g, ' ').trim()
}

function validateReply(author, content) {
  const errors = {}
  if (!author) errors.author = 'Vui lòng nhập tên tác giả.'
  else if (author.length < 2) errors.author = 'Tên tác giả phải có ít nhất 2 ký tự.'
  if (!content) errors.content = 'Nội dung trả lời không được để trống.'
  else if (content.length < 5) errors.content = 'Nội dung cần tối thiểu 5 ký tự.'
  else if (content.length > MAX_REPLY_LENGTH) errors.content = 'Nội dung không được vượt quá 250 ký tự.'
  return errors
}

export default function PostCard({
  post,
  isLiked = false,
  isMenuOpen = false,
  onToggleMenu,
  onCloseMenu,
  onLike,
  onRequestDelete,
  onAddReply,
}) {
  const [imageExpanded, setImageExpanded] = useState(false)
  const [likePulse, setLikePulse] = useState(0)
  const [replyOpen, setReplyOpen] = useState(false)
  const [replyAuthor, setReplyAuthor] = useState('')
  const [replyContent, setReplyContent] = useState('')
  const [replyErrors, setReplyErrors] = useState({})
  const menuButtonRef = useRef(null)

  const replies = Array.isArray(post.replies) ? post.replies : []

  function handleLikeClick() {
    if (!isLiked) {
      setLikePulse(value => value + 1)
    }
    onLike(post.id)
  }

  function handleReplySubmit(event) {
    event.preventDefault()
    const cleanAuthor = sanitizeText(replyAuthor)
    const cleanContent = sanitizeText(replyContent)
    const nextErrors = validateReply(cleanAuthor, cleanContent)
    setReplyErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    onAddReply(post.id, { author: cleanAuthor, content: cleanContent })
    setReplyAuthor('')
    setReplyContent('')
    setReplyErrors({})
  }

  console.log('Render PostCard:', post.id)

  const authorInputId = `bt6-reply-author-${post.id}`
  const authorErrorId = `bt6-reply-author-error-${post.id}`
  const contentInputId = `bt6-reply-content-${post.id}`
  const contentErrorId = `bt6-reply-content-error-${post.id}`

  return (
    <article className="bt6-post-card">
      <header className="bt6-post-meta">
        <span className="bt6-post-subject">{post.topic || 'Thảo luận chung'}</span>
        <strong className="bt6-post-author-name">{post.author}</strong>
        <time>{post.time}</time>
        <div className="bt6-post-meta-right">
          <span className="bt6-post-number">No. {post.id}</span>
          <div className="bt6-post-menu" data-bt6-menu-id={post.id}>
            <button
              ref={menuButtonRef}
              type="button"
              className="bt6-menu-trigger"
              data-bt6-menu-trigger={post.id}
              aria-label={`Tùy chọn bài viết của ${post.author}`}
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              onClick={() => onToggleMenu(post.id)}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <circle cx="8" cy="3" r="1.5" />
                <circle cx="8" cy="8" r="1.5" />
                <circle cx="8" cy="13" r="1.5" />
              </svg>
            </button>
            {isMenuOpen && (
              <div className="bt6-post-dropdown" role="menu" aria-label={`Tùy chọn bài viết No. ${post.id}`}>
                <button
                  type="button"
                  role="menuitem"
                  className="bt6-post-dropdown-item bt6-post-dropdown-item--danger"
                  onClick={() => {
                    onCloseMenu()
                    onRequestDelete(post, menuButtonRef.current)
                  }}
                >
                  Xóa bài
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className={`bt6-post-main${post.image ? ' bt6-post-main--image' : ''}`}>
        {post.image && (
          <figure className={`bt6-post-image${imageExpanded ? ' bt6-post-image--expanded' : ''}`}>
            <button className="bt6-post-image-button" type="button" aria-label={imageExpanded ? 'Thu nhỏ ảnh' : 'Phóng to ảnh'} aria-expanded={imageExpanded} onClick={() => setImageExpanded(value => !value)}>
              <img src={post.image} alt={post.imageAlt || 'Ảnh trong bài viết'} loading="lazy" />
            </button>
            <figcaption>{imageExpanded ? 'Bấm để thu nhỏ' : 'Bấm ảnh để xem lớn'}</figcaption>
          </figure>
        )}
        <p className="bt6-post-content">{post.content}</p>
      </div>

      <footer className="bt6-post-actions">
        <span className="bt6-like-count" aria-live="polite"><strong key={post.likes} className="bt6-like-count-number">{post.likes}</strong> lượt thích</span>
        <div className="bt6-actions">
          <button
            type="button"
            className={`bt6-like-button${isLiked ? ' bt6-like-button--liked' : ''}`}
            onClick={handleLikeClick}
            aria-pressed={isLiked}
            aria-label={isLiked ? `Bỏ thích bài viết của ${post.author}` : `Thích bài viết của ${post.author}`}
          >
            <span
              key={isLiked ? `text-${likePulse}` : 'text-unliked'}
              className={isLiked && likePulse > 0 ? 'bt6-like-label bt6-like-label--pulse' : 'bt6-like-label'}
            >
              {isLiked ? 'Đã thích' : '+ Thích'}
            </span>
            {isLiked && likePulse > 0 && (
              <span key={`pop-${likePulse}`} className="bt6-like-fx" aria-hidden="true">
                <span className="bt6-like-ring" />
                <span className="bt6-like-plus">+1</span>
              </span>
            )}
          </button>
          <button
            type="button"
            className={`bt6-secondary bt6-reply-toggle${replyOpen ? ' bt6-reply-toggle--open' : ''}`}
            aria-expanded={replyOpen}
            onClick={() => setReplyOpen(prev => !prev)}
          >
            {replies.length > 0 ? `Trả lời (${replies.length})` : 'Trả lời'}
          </button>
        </div>
      </footer>

      {replyOpen && (
        <section className="bt6-reply-section" aria-label={`Phản hồi cho bài viết No. ${post.id}`}>
          {replies.length > 0 ? (
            <ul className="bt6-reply-list">
              {replies.map(reply => (
                <li key={reply.id} className="bt6-reply-item">
                  <div className="bt6-reply-meta">
                    <strong>{reply.author}</strong>
                    <time>{reply.time}</time>
                  </div>
                  <p className="bt6-reply-content">{reply.content}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="bt6-reply-empty">Chưa có trả lời nào. Hãy viết phản hồi đầu tiên.</p>
          )}

          <form className="bt6-reply-form" onSubmit={handleReplySubmit} noValidate>
            <div className="bt6-field">
              <label htmlFor={authorInputId}>Tên tác giả</label>
              <input
                id={authorInputId}
                value={replyAuthor}
                placeholder="Nhập tên của bạn..."
                aria-invalid={!!replyErrors.author}
                aria-describedby={replyErrors.author ? authorErrorId : undefined}
                onChange={event => {
                  setReplyAuthor(event.target.value)
                  setReplyErrors(prev => ({ ...prev, author: '' }))
                }}
              />
              {replyErrors.author && <small id={authorErrorId} className="bt6-error" role="alert">{replyErrors.author}</small>}
            </div>

            <div className="bt6-field">
              <label htmlFor={contentInputId}>
                Nội dung trả lời{' '}
                <span className={replyContent.length > MAX_REPLY_LENGTH ? 'bt6-error' : 'bt6-counter'}>
                  {replyContent.length}/{MAX_REPLY_LENGTH}
                </span>
              </label>
              <textarea
                id={contentInputId}
                rows={2}
                value={replyContent}
                placeholder="Viết phản hồi của bạn..."
                aria-invalid={!!replyErrors.content}
                aria-describedby={replyErrors.content ? contentErrorId : undefined}
                onChange={event => {
                  setReplyContent(event.target.value)
                  setReplyErrors(prev => ({ ...prev, content: '' }))
                }}
              />
              {replyErrors.content && <small id={contentErrorId} className="bt6-error" role="alert">{replyErrors.content}</small>}
            </div>

            <div className="bt6-reply-form-actions">
              <button type="button" className="bt6-secondary" onClick={() => setReplyOpen(false)}>Đóng</button>
              <button type="submit">Gửi trả lời</button>
            </div>
          </form>
        </section>
      )}
    </article>
  )
}
