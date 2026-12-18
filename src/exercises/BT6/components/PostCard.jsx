import { useState } from 'react'

export default function PostCard({ post, onLike, onDelete }) {
  const [imageExpanded, setImageExpanded] = useState(false)
  console.log('Render PostCard:', post.id)

  return (
    <article className="bt6-post-card">
      <header className="bt6-post-meta">
        <span className="bt6-post-subject">{post.topic || 'Thảo luận chung'}</span>
        <strong className="bt6-post-author-name">{post.author}</strong>
        <time>{post.time}</time>
        <span className="bt6-post-number">No. {post.id}</span>
      </header>

      <div className={`bt6-post-main${post.image ? ' bt6-post-main--image' : ''}`}>
        {post.image && (
          <figure className={`bt6-post-image${imageExpanded ? ' bt6-post-image--expanded' : ''}`}>
            <button className="bt6-post-image-button" type="button" aria-label={imageExpanded ? 'Thu nhỏ ảnh' : 'Phóng to ảnh'} aria-expanded={imageExpanded} onClick={() => setImageExpanded(value => !value)}>
              <img src={post.image} alt={post.imageAlt || 'Ảnh trong bài viết'} loading="lazy" />
            </button>
            <figcaption>{imageExpanded ? 'Bấm để thu nhỏ' : 'Bấm ảnh để xem lớn'}</figcaption>
          </figure>
        )}
        <p className="bt6-post-content">{post.content}</p>
      </div>

      <footer className="bt6-post-actions">
        <span aria-live="polite">{post.likes} lượt thích</span>
        <div className="bt6-actions">
          <button type="button" onClick={() => onLike(post.id)}>+ Thích</button>
          <button type="button" className="bt6-secondary" onClick={() => onDelete(post.id)}>Xóa</button>
        </div>
      </footer>
    </article>
  )
}
