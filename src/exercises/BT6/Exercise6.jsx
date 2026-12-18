import { useEffect, useState } from 'react'
import Header from './components/Header'
import CreatePostForm from './components/CreatePostForm'
import NewsFeed from './components/NewsFeed'
import Footer from './components/Footer'
import BoardFeedback from './components/BoardFeedback'
import { forumPosts, TOPICS } from './data/forumPosts'
import { loadForumPosts, saveForumPosts } from './lib/postStorage'
import './exercise6.css'

// Normalize Vietnamese accents so e.g. "nguyen" also matches "Nguyễn".
function normalizeSearch(value) {
  return String(value).toLocaleLowerCase('vi-VN')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
}

export default function Exercise6() {
  const [posts, setPosts] = useState(loadForumPosts)
  const [storageError, setStorageError] = useState('')
  const [showFeed, setShowFeed] = useState(true)
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [topicFilter, setTopicFilter] = useState('Tất cả')
  const topicCounts = Object.fromEntries(TOPICS.map(topic => [topic, posts.filter(post => post.topic === topic).length]))

  function handleAddPost(data) {
    const newPost = {
      ...data,
      id: Date.now(),
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      likes: 0,
    }
    setPosts(prev => [newPost, ...prev])
    setShowFeed(true)
    setSearch('')
    setTopicFilter('Tất cả')
    setNotice('Đã đăng bài viết mới.')
  }

  function handleLike(id) {
    setPosts(prev => prev.map(post => post.id === id ? { ...post, likes: post.likes + 1 } : post))
  }

  function handleDelete(id) {
    if (!window.confirm('Bạn muốn xóa bài viết này?')) return
    setPosts(prev => prev.filter(post => post.id !== id))
    setNotice('Đã xóa bài viết.')
  }

  // Filtering is derived from existing state; no extra useEffect needed.
  const query = normalizeSearch(search.trim())
  const filteredPosts = posts.filter(post => {
    const matchesTopic = topicFilter === 'Tất cả' || post.topic === topicFilter
    const matchesText = !query || normalizeSearch(`${post.author} ${post.content} ${post.topic || ''}`).includes(query)
    return matchesTopic && matchesText
  })

  useEffect(() => {
    try {
      saveForumPosts(posts)
      setStorageError('')
    } catch {
      setStorageError('Không thể lưu dữ liệu trên trình duyệt này (có thể bộ nhớ đã đầy hoặc bị chặn). Bài mới chỉ còn trong phiên hiện tại.')
    }
  }, [posts])

  function handleResetData() {
    if (!window.confirm('Khôi phục 24 bài mẫu? Bài tự đăng, lượt thích và thay đổi xóa sẽ bị mất trên trình duyệt này.')) return
    setPosts(forumPosts)
    setSearch('')
    setTopicFilter('Tất cả')
    setShowFeed(true)
    setNotice('Đã khôi phục 24 bài viết mẫu.')
  }

  useEffect(() => {
    // Still demonstrates syncing React state with the browser tab title.
    document.title = `Letters Social - ${posts.length} bài viết`
  }, [posts.length])

  return (
    <section className="bt6">
      <p className="exercise-kicker">Bài thực hành 06 · Controlled &amp; Uncontrolled Forms</p>
      <Header />
      <div className="bt6-page">
        <CreatePostForm onAddPost={handleAddPost} />
        {notice && <p className="bt6-notice" role="status">{notice}</p>}
        <p className={storageError ? 'bt6-storage-hint bt6-storage-hint--error' : 'bt6-storage-hint'} role={storageError ? 'alert' : undefined}>
          {storageError || 'Lưu trên trình duyệt này: bài tự đăng, Like, xóa bài và ảnh đã nén sẽ còn sau khi tải lại trang. Không đồng bộ giữa các thiết bị.'}
        </p>

        <section className="bt6-discover" aria-label="Tìm kiếm và điều khiển bảng tin">
          <div className="bt6-discover-heading">
            <div>
              <span className="bt6-section-eyebrow">KHÁM PHÁ / FEED</span>
              <h2>Bảng tin</h2>
            </div>
            <button className="bt6-secondary" type="button" onClick={() => setShowFeed(prev => !prev)} aria-expanded={showFeed}>
              {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
            </button>
          </div>
          {showFeed && (
            <div className="bt6-search-row">
              <label className="bt6-search-field" htmlFor="bt6-search">
                <span>Tìm bài viết</span>
                <input id="bt6-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Tên người đăng, nội dung..." />
              </label>
              <label className="bt6-search-topic" htmlFor="bt6-filter-topic">
                <span>Chủ đề</span>
                <select id="bt6-filter-topic" value={topicFilter} onChange={event => setTopicFilter(event.target.value)}>
                  <option value="Tất cả">Tất cả ({posts.length})</option>
                  {TOPICS.map(topic => <option key={topic} value={topic}>{topic} ({topicCounts[topic]})</option>)}
                </select>
              </label>
            </div>
          )}
          <div className="bt6-board-tools">
            {(search || topicFilter !== 'Tất cả') && (
              <button type="button" className="bt6-secondary" onClick={() => { setSearch(''); setTopicFilter('Tất cả') }}>Xóa bộ lọc</button>
            )}
            <button type="button" className="bt6-secondary" onClick={handleResetData}>Khôi phục 24 bài mẫu</button>
            <BoardFeedback />
          </div>
        </section>

        {showFeed ? (
          <NewsFeed posts={filteredPosts} totalCount={posts.length} onLike={handleLike} onDelete={handleDelete} />
        ) : <p className="bt6-empty">Bảng tin đang ẩn. Nhấn “Hiện bảng tin” để mở lại.</p>}
      </div>
      <Footer />
    </section>
  )
}
