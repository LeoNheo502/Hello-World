import { useEffect } from 'react'
import PostCard from './PostCard'

export default function NewsFeed({ posts, onLike }) {
  console.log('Render NewsFeed')
  useEffect(() => {
    console.log('NewsFeed: effect setup')
    return () => console.log('NewsFeed: effect cleanup')
  }, [])
  return (
    <section className="bt5-feed" aria-labelledby="bt5-feed-title">
      <h2 id="bt5-feed-title">Bảng tin ({posts.length} bài viết)</h2>
      {posts.map(post => <PostCard key={post.id} post={post} onLike={onLike} />)}
    </section>
  )
}
