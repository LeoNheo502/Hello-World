import { useEffect, useState } from 'react'
import PostCard from './PostCard'

export default function NewsFeed({ posts, totalCount, likedSet, likedOnly, likedCount, viewing, query, profile, onMember, onTopic, onLike, onRequestDelete, onAddReply, canDelete = () => true, isAuthenticated = true, onRequireLogin = () => {}, onViewLocation, onTogglePin, onEditPost, topics }) {
  const [openMenuPostId, setOpenMenuPostId] = useState(null)

  useEffect(() => {
    setOpenMenuPostId(null)
  }, [posts.length])

  useEffect(() => {
    function handlePointerDown(event) {
      const menu = event.target.closest('[data-bt7-menu-id]')
      if (!menu) setOpenMenuPostId(null)
    }
    window.addEventListener('pointerdown', handlePointerDown)
    return () => window.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  function handleToggleMenu(postId) {
    setOpenMenuPostId(current => current === postId ? null : postId)
  }

  function handleCloseMenu() {
    setOpenMenuPostId(null)
  }

  const title = viewing ? 'Thảo luận đã tham gia' : 'Bảng tin'

  // Use distinct empty states for the board, favorites and search results.
  if (posts.length === 0) {
    let message
    if (totalCount === 0 && viewing) {
      message = 'Người dùng này chưa có bài viết nào.'
    } else if (totalCount === 0) {
      message = 'Bảng tin chưa có bài viết. Hãy tạo bài viết đầu tiên!'
    } else if (likedOnly && likedCount === 0) {
      message = viewing ? 'Bạn chưa thích bài nào của người này.' : 'Bạn chưa thích bài viết nào. Tắt bộ lọc “Đã thích” và chọn Thích dưới một bài viết.'
    } else {
      message = 'Không có bài viết phù hợp. Bạn thử đổi từ khóa hoặc xóa bộ lọc nhé.'
    }
    return <p className="bt7-empty" role="status">{message}</p>
  }

  return (
    <section aria-label="Bảng tin">
      <div className="bt7-count" role="status">
        {likedOnly ? 'Bài đã thích' : title} · {posts.length} / {totalCount} bài viết
      </div>
      <div className="bt7-feed-list">
        {posts.map(post => (
          <PostCard
            key={post.id}
            post={post}
            isLiked={likedSet.has(post.id)}
            isMenuOpen={openMenuPostId === post.id}
            onToggleMenu={handleToggleMenu}
            onCloseMenu={handleCloseMenu}
            profile={profile}
            viewing={viewing}
            query={query}
            onMember={onMember}
            onTopic={onTopic}
            onLike={onLike}
            onRequestDelete={onRequestDelete}
            onAddReply={onAddReply}
            canDelete={canDelete(post)}
            isAuthenticated={isAuthenticated}
            onRequireLogin={onRequireLogin}
            onViewLocation={onViewLocation}
            onTogglePin={onTogglePin}
            onEditPost={onEditPost}
            topics={topics}
          />
        ))}
      </div>
    </section>
  )
}
