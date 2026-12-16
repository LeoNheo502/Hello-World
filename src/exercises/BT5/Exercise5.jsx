import { useEffect, useState } from 'react'
import Header from './components/Header'
import NewsFeed from './components/NewsFeed'
import Footer from './components/Footer'
import { initialPosts, extraPosts } from './data/posts'
import './exercise5.css'

export default function Exercise5() {
  const [posts, setPosts] = useState(initialPosts)
  const [showFeed, setShowFeed] = useState(true)
  const hasExtraPosts = posts.some(post => post.id === extraPosts[0].id)
  console.log('Render App (BT05)')

  function handleLike(id) {
    setPosts(prev => prev.map(post =>
      post.id === id ? { ...post, likes: post.likes + 1 } : post
    ))
  }

  function handleExtraPosts() {
    setPosts(prev => prev.some(post => post.id === extraPosts[0].id)
      ? prev
      : [...prev, ...extraPosts])
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`
  }, [posts.length])

  return (
    <section className="bt5">
      <p className="exercise-kicker">Bài thực hành 05 · Rendering & Component Lifecycle</p>
      <Header />
      <div className="bt5-page">
        <div className="bt5-toolbar">
          <button type="button" onClick={() => setShowFeed(prev => !prev)} aria-expanded={showFeed}>
            {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
          </button>
          <button type="button" className="bt5-secondary" onClick={handleExtraPosts} disabled={hasExtraPosts}>
            {hasExtraPosts ? 'Đã thêm 2 bài mẫu' : '+ 2 bài mẫu (làm thêm)'}
          </button>
        </div>
        {showFeed && <NewsFeed posts={posts} onLike={handleLike} />}
        {!showFeed && <p className="bt5-empty">Bảng tin đang ẩn. Mở Console (F12) để quan sát cleanup.</p>}
      </div>
      <Footer />
    </section>
  )
}
