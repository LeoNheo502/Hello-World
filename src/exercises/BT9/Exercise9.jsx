import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Account from '../BT7/components/Account'
import { defaultProfile, memberOf, normalizeSearch, matches } from '../BT8/lib/members'
import Header from '../BT7/components/Header'
import CreatePostForm from './components/CreatePostForm'
import LoginDialog from '../BT8/components/LoginDialog'
import NewsFeed from './components/NewsFeed'
import CommunityHome from './components/CommunityHome'
import { normalizeLocation } from './lib/location'
import Footer from './components/Footer'
import BoardFeedback from '../BT6/components/BoardFeedback'
import { forumPosts, TOPICS } from '../BT8/data/forumPosts'
import { loadForumState, saveForumState } from './lib/postStorage'
import '../BT6/exercise6.css'
import '../BT7/exercise7.css'
import '../BT8/exercise8.css'
import './exercise9.css'
import './postActions.css'
import { getPosts, sendPost } from '../BT8/services/postService'

const BOARD_TOPICS = [...new Set([...TOPICS, 'Công nghệ'])]

export default function Exercise9({ isExpanded = false }) {
  const [initialState] = useState(loadForumState)
  const [profile, setProfile] = useState(initialState.profile || defaultProfile)
  const [isAuthenticated, setIsAuthenticated] = useState(initialState.authenticated)
  const [loginOpen, setLoginOpen] = useState(false)
  const [viewing, setViewing] = useState(null)
  const [editing, setEditing] = useState(false)
  const boardRef = useRef(null)
  const [screen, setScreen] = useState('home')
  const featuredTarget = useRef(null)

  useEffect(() => {
    if (screen !== 'board' || !featuredTarget.current) return
    const target = document.getElementById(featuredTarget.current)
    featuredTarget.current = null
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'start' })
  }, [screen])
  const [posts, setPosts] = useState(initialState.posts)
  // BT09 demo: the signed-in account owns this shared board.
  const isBoardOwner = Boolean(isAuthenticated)
  const deletedApiIds = useRef(new Set(initialState.deletedApiIds || []))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [reload, setReload] = useState(0)
  const sendRef = useRef(null)
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    getPosts(controller.signal).then(incoming => {
      if (controller.signal.aborted) return
      setPosts(current => {
        const previous = new Map(current.filter(p => p.source === 'api').map(p => [p.id, p]))
        return [...current.filter(p => p.source !== 'api'), ...incoming.filter(p => !deletedApiIds.current.has(p.id)).map(p => previous.get(p.id) || p)]
      })
    }).catch(err => {
      if (!controller.signal.aborted) setError(err.message || 'Không thể kết nối API')
    }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [reload])
  useEffect(() => () => sendRef.current?.abort(), [])
  const [likedIds, setLikedIds] = useState(initialState.likedIds)
  const [storageError, setStorageError] = useState('')
  const [showFeed, setShowFeed] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [draftLocation, setDraftLocation] = useState(null)
  const [mapRequest, setMapRequest] = useState(null)
  const formRef = useRef(null)
  const requestId = useRef(0)

  function openMap(mode, point = null) {
    setMapRequest({ mode, point: normalizeLocation(point), id: ++requestId.current })
  }
  function returnToForm(point) {
    if (point) setDraftLocation(normalizeLocation(point))
    setMapRequest(null)
    setShowForm(true)
    setScreen('board')
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ block: 'start' }))
  }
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
  const activeLikedSet = isAuthenticated ? likedSet : new Set()
  const likedCount = isAuthenticated ? boardPosts.filter(post => likedSet.has(post.id)).length : 0
  const filteredPosts = boardPosts.filter(post => {
    const matchesTopic = topicFilter === 'Tất cả' || post.topic === topicFilter
    const matchesText = matches(post, query, profile) || post.replies?.some(reply => matches(reply, query, profile))
    const matchesLiked = !likedOnly || likedSet.has(post.id)
    return matchesTopic && matchesText && matchesLiked
  }).sort((a, b) => Number(b.pinned === true) - Number(a.pinned === true))

  const replyCount = boardPosts.reduce((total, post) => total + (post.replies?.filter(belongsToMember).length || 0), 0)
  const imageCount = boardPosts.reduce((total, post) => total + (post.image ? 1 : 0), 0)
  const hasFilters = Boolean(search.trim() || topicFilter !== 'Tất cả' || likedOnly)
  const closeLogin = useCallback(() => setLoginOpen(false), [])

  function handleLogin(nextProfile) {
    setProfile(nextProfile)
    setIsAuthenticated(true)
    setLoginOpen(false)
    setViewing(null)
    setEditing(false)
    setShowForm(false)
    setShowFeed(true)
    clearFilters()
    setNotice(`Đã đăng nhập với tài khoản u/${nextProfile.handle}.`)
  }

  function handleLogout() {
    setDraftLocation(null)
    setMapRequest(null)
    setIsAuthenticated(false)
    setLoginOpen(false)
    setViewing(null)
    setEditing(false)
    setShowForm(false)
    setLikedOnly(false)
    setPendingDeletePost(null)
    deleteTriggerRef.current = null
    clearFilters()
    setNotice('Đã đăng xuất. Bạn vẫn có thể xem bảng tin.')
  }

  async function handleAddPost(data) {
    if (!isAuthenticated) {
      setLoginOpen(true)
      return false
    }
    if (sendRef.current) return false
    const controller = new AbortController()
    sendRef.current = controller
    setSending(true)
    setSendError('')
    try {
      await sendPost(data, controller.signal)
      if (controller.signal.aborted) return false

    const newPost = {
      ...data,
      ...(draftLocation ? { location: draftLocation } : {}),
      mine: true,
      id: `local-${crypto.randomUUID()}`,
      source: 'local',
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      likes: 0,
      replies: [],
    }
    setPosts(prev => [newPost, ...prev])
    setViewing(null)
    setShowFeed(true)
    clearFilters()
    setNotice('Đã đăng bài viết mới.')
    setDraftLocation(null)
    setMapRequest(null)
    setShowForm(false)
    return true
    } catch (err) {
      if (!controller.signal.aborted) setSendError(err.message || 'Không thể gửi bài viết')
      return false
    } finally {
      sendRef.current = null
      if (!controller.signal.aborted) setSending(false)
    }
  }

  function handleLike(id) {
    if (!isAuthenticated) {
      setLoginOpen(true)
      return
    }
    const alreadyLiked = likedSet.has(id)
    setLikedIds(prev => alreadyLiked ? prev.filter(item => item !== id) : [...prev, id])
    setPosts(prev => prev.map(post => {
      if (post.id !== id) return post
      const nextLikes = alreadyLiked ? Math.max(0, post.likes - 1) : post.likes + 1
      return { ...post, likes: nextLikes }
    }))
  }

  // Board moderation is simulated locally; editing remains author-only.
  function handleTogglePin(id) {
    if (!isBoardOwner) return
    const target = posts.find(post => post.id === id)
    if (!target) return
    setPosts(prev => prev.map(post => post.id === id
      ? { ...post, pinned: !post.pinned } : post))
    setNotice(target.pinned ? 'Đã bỏ ghim bài viết.' : 'Đã ghim bài viết lên đầu bảng tin.')
  }

  function handleEditPost(id, { content, topic }) {
    if (!isAuthenticated || !posts.some(post => post.id === id && post.mine === true)) return false
    const clean = content.replace(/<[^>]*>/g, '').replace(/[ \t]+/g, ' ').trim()
    if (clean.length < 5 || clean.length > 250 || !BOARD_TOPICS.includes(topic)) return false
    setPosts(prev => prev.map(post => post.id === id && post.mine === true
      ? { ...post, content: clean, topic, edited: true } : post))
    setNotice('Đã cập nhật bài viết.')
    return true
  }

  function handleRequestDelete(post, triggerElement) {
    if (!isBoardOwner) return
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
    if (!isBoardOwner || !pendingDeletePost) return
    const targetId = pendingDeletePost.id
    if (pendingDeletePost.source === 'api') deletedApiIds.current.add(targetId)
    setPosts(prev => prev.filter(post => post.id !== targetId))
    setLikedIds(prev => prev.filter(id => id !== targetId))
    setPendingDeletePost(null)
    deleteTriggerRef.current = null
    setNotice('Đã xóa bài viết.')
  }

  function handleAddReply(postId, { author, content }) {
    if (!isAuthenticated) {
      setLoginOpen(true)
      return
    }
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

  function openHome() {
    setMapRequest(null)
    setScreen('home')
    boardRef.current?.scrollIntoView({ block: 'start' })
  }

  function openBoard(member = null) {
    setScreen('board')
    setMapRequest(null)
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
    if (screen === 'home') {
      setViewing(null)
      setEditing(false)
      clearFilters()
    }
    setScreen('board')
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
    if (!window.confirm(`Khôi phục ${forumPosts.length} bài mẫu? Các bài viết, bình luận và lượt thích bạn đã thêm trong BT9 sẽ bị xóa.`)) return
    if (sending) return
    setDraftLocation(null)
    setMapRequest(null)
    openBoard()
    setScreen('home')
    deletedApiIds.current.clear()
    setReload(v => v + 1)
    setPosts(forumPosts)
    setLikedIds([])
    setSendError('')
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
      saveForumState(posts, likedIds, profile, isAuthenticated, [...deletedApiIds.current])
      setStorageError('')
    } catch {
      setStorageError('Không thể lưu dữ liệu trên trình duyệt này (có thể bộ nhớ đã đầy hoặc bị chặn). Thay đổi mới chỉ có hiệu lực trong phiên này.')
    }
  }, [posts, likedIds, profile, isAuthenticated])

  useEffect(() => {
    document.title = `BT09 · Letters Social · ${posts.length} bài viết`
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
    <section className="bt6 bt7 bt8 bt9" ref={boardRef}>
      <div className="bt9-frame">
      <div className="bt7-bar">
        <button className="bt7-home" type="button" onClick={openHome} aria-label="Về trang chủ Letters">
          <svg width="24" height="18" viewBox="0 0 24 18" aria-hidden="true">
            <path fill="#294939" d="M0 0h24v18H0z"/>
            <path stroke="#faf7e9" strokeWidth="1.5" fill="none" d="M0 1l12 9L24 1M0 17l9-9m6 0 9 9"/>
          </svg>
          Letters
        </button>
        <input type="search" id="bt7-search" aria-label="Tìm bài viết"
          placeholder={viewing ? 'Tìm trong hồ sơ này…' : 'Tìm bài, bình luận, u/tên, #chủ đề…'}
          value={search} onChange={event => { setSearch(event.target.value); setShowFeed(true); if (screen === 'home') { setViewing(null); setEditing(false); setTopicFilter('Tất cả'); setLikedOnly(false); setScreen('board') } }} />
        <div className="bt8-session">
          {isAuthenticated ? (
            <>
              <button type="button" className="bt7-user" onClick={() => openBoard(profile)} aria-label="Mở tài khoản của tôi">
                <span aria-hidden="true">{profile.name.slice(0,1).toUpperCase()}</span><b>u/{profile.handle}</b>
              </button>
              <button type="button" className="bt8-session-action" onClick={handleLogout}>Đăng xuất</button>
            </>
          ) : (
            <>
              <span className="bt8-guest">Khách</span>
              <button type="button" className="bt8-session-action" onClick={() => setLoginOpen(true)}>Đăng nhập</button>
            </>
          )}
        </div>
      </div>
      <nav className="bt9-screen-nav bt9-home-return" aria-label="Điều hướng Letters">
        <button type="button" aria-current={screen === 'home' ? 'page' : undefined} onClick={openHome}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M1 7.5 8 1.5l7 6M3 6v8h4v-4h2v4h4V6"/></svg>
          Trang chủ
        </button>
        <span aria-hidden="true">/</span>
        <button type="button" aria-current={screen === 'board' ? 'page' : undefined} onClick={() => openBoard()}>Bảng tin chung</button>
      </nav>
      <nav className="bt7-nav" aria-label="Lọc theo chủ đề">
        <div className="bt7-boards">
          {['Tất cả', ...BOARD_TOPICS].map(topic => (
            <button type="button" key={topic} aria-pressed={topicFilter === topic} onClick={() => selectTopic(topic)}>
              {topic}
            </button>
          ))}
        </div>
        <span>BT09 / Ứng dụng Web</span>
      </nav>

      {notice && <p className="bt7-notice" role="status">{notice}</p>}
      {storageError && <p className="bt7-notice bt6-error" role="alert">{storageError}</p>}
      <div className="bt9-home-screen" hidden={screen !== 'home'}>
        <CommunityHome topics={BOARD_TOPICS} posts={posts}
          onSelect={topic => { openBoard(); selectTopic(topic) }}
          onOpenPost={post => {
            featuredTarget.current = `bt9-thread-${post.id}`
            openBoard()
          }} />
      </div>
      <div className="bt9-main-column" hidden={screen !== 'board'}>
      <Header
        viewing={viewing}
        isOwner={isAuthenticated && viewing?.handle === profile.handle}
        onHome={() => openBoard()}
        onEdit={() => { setShowForm(false); setEditing(value => !value) }}
        totalPosts={boardPosts.filter(belongsToMember).length}
        imageCount={imageCount}
        replyCount={replyCount}
        showForm={showForm}
        onToggle={() => {
          if (!isAuthenticated) {
            setLoginOpen(true)
            return
          }
          setEditing(false)
          setShowForm(value => !value)
        }}
      />

      {editing && isAuthenticated && (
        <Account profile={profile} onSave={saveProfile} onCancel={() => setEditing(false)}
          reserved={new Set([...forumPosts, ...posts]
            .flatMap(post => [post, ...(post.replies || [])])
            .filter(item => !item.mine)
            .map(item => memberOf(item, profile).handle))} />
      )}
      {/* Keep the form mounted so closing it does not discard an unfinished post. */}
      <div id="bt7-form" ref={formRef} hidden={!showForm || !isAuthenticated}>
        <p>Đăng với tài khoản <b>u/{profile.handle}</b> · Có thể dùng bút danh ở ô tên tác giả.</p>
        <CreatePostForm key={resetCounter} onAddPost={handleAddPost} sending={sending} location={draftLocation} onPickLocation={() => openMap('pick', draftLocation)} onRemoveLocation={() => setDraftLocation(null)} />
        {sendError && <p role="alert" className="bt8-error">{sendError}. Nội dung vẫn được giữ để thử lại.</p>}
      </div>

      <div className="bt7-toolbar">
        <button type="button" aria-pressed={likedOnly} onClick={() => {
          if (!isAuthenticated) {
            setLoginOpen(true)
            return
          }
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
            likedSet={activeLikedSet}
            onTopic={selectTopic}
            onLike={handleLike}
            onRequestDelete={handleRequestDelete}
            onTogglePin={handleTogglePin}
            onEditPost={handleEditPost}
            topics={BOARD_TOPICS}
            onAddReply={handleAddReply}
            canDelete={() => isBoardOwner}
            isAuthenticated={isAuthenticated}
            onRequireLogin={() => setLoginOpen(true)}
            onViewLocation={point => openMap('view', point)}
          />
        ) : <p className="bt7-empty" role="status">Bảng tin đang ẩn. Chọn “Hiện bảng tin” để xem lại.</p>}
      </div>

      </div>
      <section className="bt9-home-tools" hidden={screen !== 'home'} aria-labelledby="bt9-tools-title">
        <h2 id="bt9-tools-title">Công cụ diễn đàn</h2>
      <div className="bt7-tools">
        <BoardFeedback />
        <div className="bt8-api-actions">
          <button
            type="button"
            className="bt6-secondary"
            disabled={loading}
            aria-busy={loading}
            onClick={() => setReload(value => value + 1)}
          >
            {loading ? 'Đang tải API…' : 'Tải lại từ API'}
          </button>
          <button type="button" className="bt6-secondary" disabled={sending} onClick={handleResetData}>
            Khôi phục {forumPosts.length} bài mẫu
          </button>
          {error && <small role="alert" className="bt8-error">{error}. Bảng tin cục bộ vẫn khả dụng.</small>}
        </div>
      </div>
      </section>
      </div>
      <Footer active={isExpanded} onTop={() => boardRef.current?.scrollIntoView({ block: 'start' })} onTopic={selectTopic} onHome={openHome} topics={BOARD_TOPICS}
        request={mapRequest} onConfirmLocation={returnToForm} onCancelLocation={() => returnToForm(null)} />

      {loginOpen && (
        <LoginDialog
          profile={profile}
          reserved={new Set([...forumPosts, ...posts]
            .flatMap(post => [post, ...(post.replies || [])])
            .filter(item => !item.mine)
            .map(item => memberOf(item, profile).handle))}
          onLogin={handleLogin}
          onClose={closeLogin}
        />
      )}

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
