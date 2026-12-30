import { useId, useRef, useState } from 'react'
import { matches, memberOf } from '../../BT7/lib/members'
import { normalizeLocation, formatLocation } from '../lib/location'

const MAX_REPLY_LENGTH = 250
const CONTENT_PREVIEW_LENGTH = 120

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
  onTopic,
  profile,
  viewing,
  query,
  onMember,
  onLike,
  onRequestDelete,
  onAddReply,
  canDelete = true,
  isAuthenticated = true,
  onRequireLogin = () => {},
  onViewLocation,
  onTogglePin,
  onEditPost,
  topics = [],
}) {
  const menuButtonRef = useRef(null)
  const [imageExpanded, setImageExpanded] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [pulse, setPulse] = useState(0)
  const [replyOpen, setReplyOpen] = useState(false)
  const [replyAuthor, setReplyAuthor] = useState(null)
  const [replyContent, setReplyContent] = useState('')
  const [replyErrors, setReplyErrors] = useState({})
  const [expanded, setExpanded] = useState(false)
  const [editDraft, setEditDraft] = useState(null)
  const [editError, setEditError] = useState('')
  const canManage = canDelete && isAuthenticated
  const canEdit = isAuthenticated && post.mine === true

  function startEditing() {
    if (!canEdit) return
    onCloseMenu()
    setEditError('')
    setEditDraft({ content: post.content, topic: post.topic })
  }

  function submitEdit(event) {
    event.preventDefault()
    if (!canEdit || !editDraft) return
    const content = sanitizeText(editDraft.content)
    if (content.length < 5 || content.length > 250) {
      setEditError('Nội dung cần từ 5 đến 250 ký tự.')
      return
    }
    if (!onEditPost(post.id, { content, topic: editDraft.topic })) {
      setEditError('Không thể cập nhật bài viết. Kiểm tra chủ đề và quyền chỉnh sửa.')
      return
    }
    setEditDraft(null)
    setEditError('')
    setExpanded(true)
    requestAnimationFrame(() => menuButtonRef.current?.focus())
  }
  const replyAuthorRef = useRef(null)
  const numberRef = useRef(null)
  const uniqueId = useId()

  const location = normalizeLocation(post.location)
  const member = memberOf(post, profile)
  const replies = Array.isArray(post.replies) ? post.replies : []
  // Show the relevant comment when a search or a profile leads to this thread.
  const previewReply = (query && replies.find(reply => matches(reply, query, profile)))
    || (viewing && replies.find(reply => memberOf(reply, profile).handle === viewing.handle))
    || replies[0]
  const visibleReplies = showAll || replyOpen ? replies : previewReply ? [previewReply] : []
  const characters = Array.from(post.content)
  const needsReadMore = characters.length > CONTENT_PREVIEW_LENGTH
  let displayedContent = post.content
  if (needsReadMore && !expanded) {
    const preview = characters.slice(0, CONTENT_PREVIEW_LENGTH).join('')
    const boundary = preview.lastIndexOf(' ')
    displayedContent = (boundary >= 100 && characters[CONTENT_PREVIEW_LENGTH] !== ' ' ? preview.slice(0, boundary) : preview.trimEnd()) + '…'
  }

  function openReply() {
    if (!isAuthenticated) {
      onRequireLogin()
      return
    }
    setReplyOpen(true)
    requestAnimationFrame(() => replyAuthorRef.current?.focus())
  }

  function handleReplySubmit(event) {
    event.preventDefault()
    if (!isAuthenticated) {
      onRequireLogin()
      return
    }
    const cleanAuthor = sanitizeText(replyAuthor ?? profile.name)
    const cleanContent = sanitizeText(replyContent)
    const nextErrors = validateReply(cleanAuthor, cleanContent)
    setReplyErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setShowAll(true)
    onAddReply(post.id, { author: cleanAuthor, content: cleanContent })
    setReplyAuthor(null)
    setReplyContent('')
    setReplyErrors({})
    setReplyOpen(true)
  }

  return (
    <article className="bt7-post-card" id={`bt9-thread-${post.id}`} tabIndex={-1}>
      <header className="bt7-post-meta">
        <button type="button" className="bt7-topic" onClick={() => onTopic(post.topic)}>{post.topic}</button>
        <button type="button" className="bt7-author" onClick={() => onMember(member)}>
          <strong>{post.author}</strong> <span>u/{member.handle}</span>
        </button>
        <time>{post.time}</time>
        <button className="bt7-number" ref={numberRef} type="button" onClick={openReply} title="Trả lời bài này">
          No.{post.id}
        </button>
        {post.pinned === true && <span className="bt9-pinned-label">Đã ghim</span>}
        {post.edited === true && <span className="bt9-edited-label">Đã sửa</span>}
        {canManage && (
          <div className="bt6-post-menu" data-bt7-menu-id={post.id} onKeyDown={event => {
            if (isMenuOpen && event.key === 'Escape') {
              event.stopPropagation()
              onCloseMenu()
              menuButtonRef.current?.focus()
            }
          }}>
            <button
              ref={menuButtonRef} type="button" className="bt6-menu-trigger"
              aria-label={`Tùy chọn bài viết của ${post.author}`} aria-expanded={isMenuOpen}
              onClick={event => {
                const { left } = event.currentTarget.getBoundingClientRect()
                event.currentTarget.parentElement.dataset.align = left < 120 ? 'start' : 'end'
                onToggleMenu(post.id)
              }}
            >⋯</button>
            {isMenuOpen && (
              <div className="bt6-post-dropdown">
                <button type="button" className="bt6-post-dropdown-item" onClick={() => { onCloseMenu(); onTogglePin(post.id); menuButtonRef.current?.focus() }}>
                  {post.pinned ? 'Bỏ ghim bài' : 'Ghim bài'}
                </button>
                {canEdit && <button type="button" className="bt6-post-dropdown-item" onClick={startEditing}>Sửa bài</button>}
                <button type="button" className="bt6-post-dropdown-item bt6-post-dropdown-item--danger"
                  onClick={() => { onCloseMenu(); onRequestDelete(post, menuButtonRef.current) }}>
                  Xóa bài
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      <div className={`bt6-post-main bt7-post-main${post.image ? ' bt6-post-main--image' : ''}`}>
        {post.image && (
          <figure className={`bt6-post-image bt7-post-image${imageExpanded ? ' bt6-post-image--expanded' : ''}`}>
            <button className="bt6-post-image-button" type="button" aria-label={imageExpanded ? 'Thu nhỏ ảnh' : 'Phóng to ảnh'} aria-expanded={imageExpanded} onClick={() => setImageExpanded(value => !value)}>
              <img src={post.image} alt={post.imageAlt || 'Ảnh trong bài viết'} loading="lazy" />
            </button>
            <figcaption>{imageExpanded ? 'Bấm để thu nhỏ' : 'Bấm ảnh để xem lớn'}</figcaption>
          </figure>
        )}

        {canEdit && editDraft ? (
          <form className="bt9-edit-post" onSubmit={submitEdit}>
            <label htmlFor={`edit-topic-${uniqueId}`}>Chủ đề</label>
            <select id={`edit-topic-${uniqueId}`} value={editDraft.topic} onChange={event => setEditDraft(d => ({ ...d, topic: event.target.value }))}>
              {[...new Set([post.topic, ...topics])].map(topic => <option key={topic} value={topic}>{topic}</option>)}
            </select>
            <label htmlFor={`edit-text-${uniqueId}`}>Nội dung · {editDraft.content.length}/250</label>
            <textarea id={`edit-text-${uniqueId}`} autoFocus rows={5} value={editDraft.content} onChange={event => { setEditDraft(d => ({ ...d, content: event.target.value })); setEditError('') }} />
            {editError && <p role="alert" className="bt6-error">{editError}</p>}
            <div className="bt9-edit-actions">
              <button type="button" onClick={() => { setEditDraft(null); setEditError(''); menuButtonRef.current?.focus() }}>Hủy</button>
              <button type="submit" className="bt9-edit-save">Lưu thay đổi</button>
            </div>
          </form>
        ) : <div className="bt7-post-copy">
          <p className="bt6-post-content" id={`text-${uniqueId}`}>{displayedContent}</p>
          {needsReadMore && (
            <button type="button" className="bt7-read-more" aria-controls={`text-${uniqueId}`} aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>
              {expanded ? 'Thu gọn' : 'Xem thêm'}
            </button>
          )}
        </div>}
      </div>

      {location && <div className="bt9-post-location">
        <span>Vị trí đính kèm · {formatLocation(location)}</span>
        <button type="button" className="bt9-post-location-link" onClick={() => onViewLocation(location)}>[ Xem trên bản đồ ↘ ]</button>
      </div>}
      <footer className="bt7-post-actions">
        <button type="button" className="bt7-like" aria-pressed={isLiked} onClick={() => {
            if (!isAuthenticated) {
              onRequireLogin()
              return
            }
            if (!isLiked) setPulse(n => n + 1)
            onLike(post.id)
          }}
          aria-label={`${isLiked ? 'Bỏ thích' : 'Thích'} bài viết của ${post.author}`}>
          <span key={`heart-${pulse}`} className={isLiked && pulse ? 'bt7-heart bt7-pop' : 'bt7-heart'} aria-hidden="true">
            <svg viewBox="0 0 16 15" width="18" height="17" shapeRendering="crispEdges">
              <path d="M1 3h2V1h3v1h1v1h2V2h1V1h3v2h2v5h-2v2h-2v2H9v2H7v-2H5v-2H3V8H1Z" stroke="currentColor" fill={isLiked ? 'currentColor' : 'none'}/>
              {isLiked && <path d="M3 4h2v2H3z" fill="#ffefd7"/>}
            </svg>
          </span>
          {isLiked ? 'Đã thích' : 'Thích'} <b key={`likes-${post.likes}`} aria-live="polite">{post.likes}</b>
        </button>
        <button type="button" className="bt7-reply" aria-expanded={replyOpen} onClick={() => {
          if (!isAuthenticated) {
            onRequireLogin()
            return
          }
          setReplyOpen(prev => !prev)
        }}>
          {replyOpen ? 'Đóng ô trả lời' : 'Trả lời'}
        </button>
        {replies.length > 1 && !replyOpen && (
          <button type="button" className="bt7-more" aria-expanded={showAll} onClick={() => setShowAll(prev => !prev)}>
            {showAll ? 'Thu gọn bình luận' : `Xem cả ${replies.length} bình luận`}
          </button>
        )}
      </footer>

      {visibleReplies.length > 0 && (
        <ul className="bt7-comments" aria-label={`Bình luận cho bài ${post.id}`}>
          {visibleReplies.map(reply => {
            const author = memberOf(reply, profile)
            return (
              <li key={reply.id} className="bt6-reply-item">
                <div className="bt6-reply-meta">
                  <button type="button" className="bt7-author" onClick={() => onMember(author)}>
                    <strong>{reply.author}</strong> <span>u/{author.handle}</span>
                  </button>
                  <time>{reply.time}</time>
                </div>
                <p className="bt6-reply-content">
                  <button type="button" className="bt7-quote" title="Về bài gốc" onClick={() => numberRef.current?.focus()}>
                    &gt;&gt;{post.id}
                  </button>{' '}{reply.content}
                </p>
              </li>
            )
          })}
        </ul>
      )}

      {replyOpen && isAuthenticated && (
        <section className="bt6-reply-section bt7-reply-section" aria-label={`Phản hồi cho bài viết No. ${post.id}`}>
          <strong className="bt7-quote">Trả lời &gt;&gt;{post.id}</strong>
          <form className="bt6-reply-form" onSubmit={handleReplySubmit} noValidate>
            <div className="bt6-field">
              <label htmlFor={`bt7-reply-author-${uniqueId}`}>Tên tác giả</label>
              <input
                ref={replyAuthorRef}
                id={`bt7-reply-author-${uniqueId}`}
                value={replyAuthor ?? profile.name}
                placeholder="Nhập tên của bạn..."
                aria-invalid={!!replyErrors.author}
                aria-describedby={replyErrors.author ? `bt7-reply-author-error-${uniqueId}` : undefined}
                onChange={event => {
                  setReplyAuthor(event.target.value)
                  setReplyErrors(prev => ({ ...prev, author: '' }))
                }}
              />
              {replyErrors.author && <small id={`bt7-reply-author-error-${uniqueId}`} className="bt6-error" role="alert">{replyErrors.author}</small>}
            </div>

            <div className="bt6-field">
              <label htmlFor={`bt7-reply-content-${uniqueId}`}>
                Nội dung trả lời <span className={replyContent.length > MAX_REPLY_LENGTH ? 'bt6-error' : 'bt6-counter'}>{replyContent.length}/{MAX_REPLY_LENGTH}</span>
              </label>
              <textarea
                id={`bt7-reply-content-${uniqueId}`}
                rows={3}
                value={replyContent}
                placeholder="Viết phản hồi của bạn..."
                aria-invalid={!!replyErrors.content}
                aria-describedby={replyErrors.content ? `bt7-reply-content-error-${uniqueId}` : undefined}
                onChange={event => {
                  setReplyContent(event.target.value)
                  setReplyErrors(prev => ({ ...prev, content: '' }))
                }}
              />
              {replyErrors.content && <small id={`bt7-reply-content-error-${uniqueId}`} className="bt6-error" role="alert">{replyErrors.content}</small>}
            </div>

            <div className="bt6-reply-form-actions">
              <button type="button" className="bt6-secondary" onClick={() => setReplyOpen(false)}>Đóng</button>
              <button type="submit">Gửi phản hồi</button>
            </div>
          </form>
        </section>
      )}
    </article>
  )
}
