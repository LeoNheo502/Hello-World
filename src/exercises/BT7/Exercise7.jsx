import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Account from './components/Account'
import { defaultProfile, memberOf, normalizeSearch, matches } from './lib/members'
import Header from './components/Header'
import CreatePostForm from '../BT6/components/CreatePostForm'
import NewsFeed from './components/NewsFeed'
import Footer from '../BT6/components/Footer'
import BoardFeedback from '../BT6/components/BoardFeedback'
import { forumPosts, TOPICS } from './data/forumPosts'
import { loadForumState, saveForumState } from './lib/postStorage'
import '../BT6/exercise6.css'
import './exercise7.css'

export default function Exercise7() {
  const [initialState] = useState(loadForumState)
  const [profile, setProfile] = useState(initialState.profile || defaultProfile)
  const [viewing, setViewing] = useState(null)
  const [editing, setEditing] = useState(false)
  const boardRef = useRef(null)
  const [posts, setPosts] = useState(initialState.posts)
  const [likedIds, setLikedIds] = useState(initialState.likedIds)
  const [storageError, setStorageError] = useState('')
  const [showFeed, setShowFeed] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [likedOnly, setLikedOnly] = useState(false)
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [topicFilter, setTopicFilter] = useState('Tất cả')
  const [pendingDeletePost, setPendingDeletePost] = useState(null)
  const [resetCounter, setResetCounter] = useState(0)

  const deleteTriggerRef = useRef(null)
  const cancelButtonRef = useRef(null)
  const confirmButtonRef = useRef(null)

  const likedSet = new Set(likedIds)
  const query = normalizeSearch(search.trim())
  const belongsToMember = item => !viewing || memberOf(item, profile).handle === viewing.handle
  const boardPosts = viewing
    ? posts.filter(post => belongsToMember(post) || post.replies?.some(belongsToMember))
    : posts
  const likedCount = boardPosts.filter(post => likedSet.has(post.id)).length
  const filteredPosts = boardPosts.filter(post => {
    const matchesTopic = topicFilter === 'Tất cả' || post.topic === topicFilter
    const matchesText = matches(post, query, profile) || post.replies?.some(reply => matches(reply, query, profile))
    const matchesLiked = !likedOnly || likedSet.has(post.id)
    return matchesTopic && matchesText && matchesLiked
  })

  const replyCount = boardPosts.reduce((total, post) => total + (post.replies?.filter(belongsToMember).length || 0), 0)
  const imageCount = boardPosts.reduce((total, post) => total + (post.image ? 1 : 0), 0)
  const hasFilters = Boolean(search.trim() || topicFilter !== 'Tất cả' || likedOnly)

  function handleAddPost(data) {
    const newPost = {
      ...data,
      mine: true,
      id: Date.now(),
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      likes: 0,
    }
    setPosts(prev => [newPost, ...prev])
    setViewing(null)
    setShowFeed(true)
    clearFilters()
    setNotice('Đã đăng bài viết mới.')
    setShowForm(false)
  }

  function handleLike(id) {
    const alreadyLiked = likedSet.has(id)
    setLikedIds(prev => alreadyLiked ? prev.filter(item => item !== id) : [...prev, id])
    setPosts(prev => prev.map(post => {
      if (post.id !== id) return post
      const nextLikes = alreadyLiked ? Math.max(0, post.likes - 1) : post.likes + 1
      return { ...post, likes: nextLikes }
    }))
  }

  function handleRequestDelete(post, triggerElement) {
    deleteTriggerRef.current = triggerElement || null
    setPendingDeletePost(post)
  }

  function handleCancelDelete() {
    const trigger = deleteTriggerRef.current
    setPendingDeletePost(null)
    deleteTriggerRef.current = null
    requestAnimationFrame(() => {
      if (trigger && trigger.isConnected) trigger.focus()
    })
  }

  function handleConfirmDelete() {
    if (!pendingDeletePost) return
    const targetId = pendingDeletePost.id
    setPosts(prev => prev.filter(post => post.id !== targetId))
    setLikedIds(prev => prev.filter(id => id !== targetId))
    setPendingDeletePost(null)
    deleteTriggerRef.current = null
    setNotice('Đã xóa bài viết.')
  }

  function handleAddReply(postId, { author, content }) {
    const time = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    setPosts(prev => prev.map(post => {
      if (post.id !== postId) return post
      const currentReplies = Array.isArray(post.replies) ? post.replies : []
      const maxReplyId = currentReplies.reduce((max, reply) => Math.max(max, reply.id), 0)
      const newReply = {
        id: Math.max(Date.now(), maxReplyId + 1),
        author,
        mine: true,
        content,
        time,
      }
      return { ...post, replies: [...currentReplies, newReply] }
    }))
  }

  function openBoard(member = null) {
    clearFilters()
    setViewing(member)
    setEditing(false)
    setShowForm(false)
    setShowFeed(true)
    boardRef.current?.scrollIntoView({ block: 'start' })
  }

  function saveProfile(next) {
    setProfile(next)
    openBoard(next)
    setNotice('Đã cập nhật hồ sơ.')
  }

  function selectTopic(topic) {
    boardRef.current?.scrollIntoView({ block: 'start' })
    setTopicFilter(topic)
    setShowFeed(true)
  }

  function clearFilters() {
    setSearch('')
    setTopicFilter('Tất cả')
    setLikedOnly(false)
  }

  function handleResetData() {
    if (!window.confirm(`Khôi phục ${forumPosts.length} bài mẫu? Các bài viết, bình luận và lượt thích bạn đã thêm trong BT7 sẽ bị xóa.`)) return
    openBoard()
    setPosts(forumPosts)
    setLikedIds([])
    setPendingDeletePost(null)
    deleteTriggerRef.current = null
    setResetCounter(value => value + 1)
    setNotice(`Đã khôi phục ${forumPosts.length} bài viết mẫu.`)
  }

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3500)
    return () => clearTimeout(timer)
  }, [notice, posts])

  useEffect(() => {
    try {
      saveForumState(posts, likedIds, profile)
      setStorageError('')
    } catch {
      setStorageError('Không thể lưu dữ liệu trên trình duyệt này (có thể bộ nhớ đã đầy hoặc bị chặn). Thay đổi mới chỉ có hiệu lực trong phiên này.')
    }
  }, [posts, likedIds, profile])

  useEffect(() => {
    document.title = `BT07 · Letters Social · ${posts.length} bài viết`
  }, [posts.length])

  useEffect(() => {
    if (!pendingDeletePost) return
    cancelButtonRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        handleCancelDelete()
        return
      }
      if (event.key === 'Tab') {
        const cancelEl = cancelButtonRef.current
        const confirmEl = confirmButtonRef.current
        if (!cancelEl || !confirmEl) return
        if (event.shiftKey && document.activeElement === cancelEl) {
          event.preventDefault()
          confirmEl.focus()
        } else if (!event.shiftKey && document.activeElement === confirmEl) {
          event.preventDefault()
          cancelEl.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [pendingDeletePost])

  return (
    <section className="bt6 bt7" ref={boardRef}>
      <div className="bt7-bar">
        <button className="bt7-home" type="button" onClick={() => openBoard()} aria-label="Về bảng tin chính">
          <svg width="24" height="18" viewBox="0 0 24 18" aria-hidden="true">
            <path fill="#294939" d="M0 0h24v18H0z"/>
            <path stroke="#faf7e9" strokeWidth="1.5" fill="none" d="M0 1l12 9L24 1M0 17l9-9m6 0 9 9"/>
          </svg>
          Letters
        </button>
        <input type="search" id="bt7-search" aria-label="Tìm bài viết"
          placeholder={viewing ? 'Tìm trong hồ sơ này…' : 'Tìm bài, bình luận, u/tên, #chủ đề…'}
          value={search} onChange={event => { setSearch(event.target.value); setShowFeed(true) }} />
        <button type="button" className="bt7-user" onClick={() => openBoard(profile)} aria-label="Mở tài khoản của tôi">
          <span aria-hidden="true">{profile.name.slice(0,1).toUpperCase()}</span><b>u/{profile.handle}</b>
        </button>
      </div>
      <nav className="bt7-nav" aria-label="Lọc theo chủ đề">
        <div className="bt7-boards">
          {['Tất cả', ...TOPICS].map(topic => (
            <button type="button" key={topic} aria-pressed={topicFilter === topic} onClick={() => selectTopic(topic)}>
              {topic}
            </button>
          ))}
        </div>
        <span>BT07 / Ứng dụng Web</span>
      </nav>
      <Header
        viewing={viewing}
        isOwner={viewing?.handle === profile.handle}
        onHome={() => openBoard()}
        onEdit={() => { setShowForm(false); setEditing(value => !value) }}
        totalPosts={boardPosts.filter(belongsToMember).length}
        imageCount={imageCount}
        replyCount={replyCount}
        showForm={showForm}
        onToggle={() => { setEditing(false); setShowForm(value => !value) }}
      />

      {editing && (
        <Account profile={profile} onSave={saveProfile} onCancel={() => setEditing(false)}
          reserved={new Set([...forumPosts, ...posts]
            .flatMap(post => [post, ...(post.replies || [])])
            .filter(item => !item.mine)
            .map(item => memberOf(item, profile).handle))} />
      )}
      {/* Keep the form mounted so closing it does not discard an unfinished post. */}
      <div id="bt7-form" hidden={!showForm}>
        <p>Đăng với tài khoản <b>u/{profile.handle}</b> · Có thể dùng bút danh ở ô tên tác giả.</p>
        <CreatePostForm key={resetCounter} onAddPost={handleAddPost} />
      </div>
      {notice && <p className="bt7-notice" role="status">{notice}</p>}
      {storageError && <p className="bt7-notice bt6-error" role="alert">{storageError}</p>}

      <div className="bt7-toolbar">
        <button type="button" aria-pressed={likedOnly} onClick={() => {
          setLikedOnly(value => !value)
          setShowFeed(true)
        }}>
          <span aria-hidden="true">{likedOnly ? '♥' : '♡'}</span> Đã thích ({likedCount})
        </button>
        <button type="button" aria-label={showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'} aria-expanded={showFeed} aria-controls="bt7-feed" onClick={() => setShowFeed(value => !value)}>
          {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
        </button>
        <span className="bt7-active">{topicFilter === 'Tất cả' ? 'Tất cả chủ đề' : topicFilter}</span>
        {hasFilters && <button type="button" onClick={clearFilters}>Xóa bộ lọc</button>}
      </div>

      <div id="bt7-feed">
        {showFeed ? (
          <NewsFeed
            key={resetCounter}
            posts={filteredPosts}
            totalCount={boardPosts.length}
            viewing={viewing}
            query={query}
            profile={profile}
            onMember={openBoard}
            likedOnly={likedOnly}
            likedCount={likedCount}
            likedSet={likedSet}
            onTopic={selectTopic}
            onLike={handleLike}
            onRequestDelete={handleRequestDelete}
            onAddReply={handleAddReply}
          />
        ) : <p className="bt7-empty" role="status">Bảng tin đang ẩn. Chọn “Hiện bảng tin” để xem lại.</p>}
      </div>

      <div className="bt7-tools">
        <BoardFeedback />
        <button type="button" className="bt6-secondary" onClick={handleResetData}>Khôi phục {forumPosts.length} bài mẫu</button>
      </div>
      <Footer />

      {pendingDeletePost && createPortal(
        <div
          className="bt6-modal-portal"
          onClick={event => {
            if (event.target === event.currentTarget) handleCancelDelete()
          }}
        >
          <div
            className="bt6-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="bt7-delete-modal-title"
            aria-describedby="bt7-delete-modal-desc"
          >
            <span className="bt6-modal-eyebrow">XÁC NHẬN XÓA BÀI</span>
            <h2 id="bt7-delete-modal-title" className="bt6-modal-title">Bạn có muốn xóa bài viết này?</h2>
            <p id="bt7-delete-modal-desc" className="bt6-modal-desc">No. {pendingDeletePost.id} · {pendingDeletePost.author}</p>
            <p className="bt6-modal-note">Hành động này không thể hoàn tác.</p>
            <div className="bt6-modal-actions">
              <button ref={cancelButtonRef} type="button" className="bt6-modal-cancel" onClick={handleCancelDelete}>Hủy</button>
              <button ref={confirmButtonRef} type="button" className="bt6-modal-confirm" onClick={handleConfirmDelete}>Xóa bài</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  )
}
