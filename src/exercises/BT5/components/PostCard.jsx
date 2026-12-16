export default function PostCard({ post, onLike }) {
  console.log('Render PostCard:', post.id)
  return (
    <article className="bt5-post-card">
      <div className="bt5-post-meta">
        <strong>{post.author}</strong>
        <time>{post.time}</time>
      </div>
      <p>{post.content}</p>
      <div className="bt5-post-actions">
        <span aria-live="polite">{post.likes} lượt thích</span>
        <button type="button" onClick={() => onLike(post.id)}>Thích</button>
      </div>
    </article>
  )
}
