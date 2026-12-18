import { useEffect } from 'react'
import PostCard from './PostCard'

export default function NewsFeed({ posts, totalCount, onLike, onDelete }) {
  console.log('Render NewsFeed')
  useEffect(() => {
    console.log('NewsFeed: effect setup')
    return () => console.log('NewsFeed: effect cleanup')
  }, [])

  return (
    <section className="bt6-feed" aria-labelledby="bt6-feed-title">
      <div className="bt6-feed-count">
        <h2 id="bt6-feed-title">/learning/ · Danh sách bài viết</h2>
        <span>{posts.length === totalCount ? `${totalCount} bài viết` : `${posts.length} / ${totalCount} bài viết`}</span>
      </div>
      {posts.length === 0 && <p className="bt6-empty">Không tìm thấy bài viết phù hợp. Hãy thử từ khóa hoặc chủ đề khác.</p>}
      {posts.map(post => <PostCard key={post.id} post={post} onLike={onLike} onDelete={onDelete} />)}
    </section>
  )
}
