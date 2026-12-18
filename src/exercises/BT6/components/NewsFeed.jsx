import { useEffect, useState } from 'react'
import PostCard from './PostCard'

export default function NewsFeed({
  posts,
  totalCount,
  likedIds = [],
  resetCounter = 0,
  onLike,
  onRequestDelete,
  onAddReply,
}) {
  const [openMenuPostId, setOpenMenuPostId] = useState(null)

  console.log('Render NewsFeed')
  useEffect(() => {
    console.log('NewsFeed: effect setup')
    return () => console.log('NewsFeed: effect cleanup')
  }, [])

  useEffect(() => {
    setOpenMenuPostId(null)
  }, [resetCounter])

  useEffect(() => {
    if (openMenuPostId !== null && !posts.some(post => post.id === openMenuPostId)) {
      setOpenMenuPostId(null)
    }
  }, [posts, openMenuPostId])

  useEffect(() => {
    if (openMenuPostId === null) return

    function handlePointerDown(event) {
      if (
        !(event.target instanceof Element) ||
        !event.target.closest(`[data-bt6-menu-id="${openMenuPostId}"]`)
      ) {
        setOpenMenuPostId(null)
      }
    }

    function handleKeyDown(event) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      const trigger = document.querySelector(`[data-bt6-menu-trigger="${openMenuPostId}"]`)
      setOpenMenuPostId(null)
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [openMenuPostId])

  function handleToggleMenu(postId) {
    setOpenMenuPostId(prev => (prev === postId ? null : postId))
  }

  function handleCloseMenu() {
    setOpenMenuPostId(null)
  }

  const likedSet = new Set(likedIds)

  return (
    <section className="bt6-feed" aria-labelledby="bt6-feed-title">
      <div className="bt6-feed-count">
        <h2 id="bt6-feed-title">News Feeds</h2>
        <span>{posts.length === totalCount ? `${totalCount} bài viết` : `${posts.length} / ${totalCount} bài viết`}</span>
      </div>
      {posts.length === 0 && <p className="bt6-empty">Không tìm thấy bài viết phù hợp. Hãy thử từ khóa hoặc chủ đề khác.</p>}
      {posts.map(post => (
        <PostCard
          key={post.id}
          post={post}
          isLiked={likedSet.has(post.id)}
          isMenuOpen={openMenuPostId === post.id}
          onToggleMenu={handleToggleMenu}
          onCloseMenu={handleCloseMenu}
          onLike={onLike}
          onRequestDelete={onRequestDelete}
          onAddReply={onAddReply}
        />
      ))}
    </section>
  )
}
