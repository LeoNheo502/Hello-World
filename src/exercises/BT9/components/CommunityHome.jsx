import './communityHomeMatrix.css'

function HomeBanner() {

  const trees = [[3,0,2],[23,13,1.3],[37,8,1.7],[55,26,1],[68,17,1.4],[83,25,1.1],[99,34,.7],
    [113,30,1],[126,37,.75],[244,35,.7],[254,28,1],[268,23,1.3],[282,32,.9],[294,17,1.4],
    [310,25,1],[321,12,1.6],[337,17,1.5],[353,2,2]]
  return (
    <svg className="bt9-home-banner" viewBox="0 0 352 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true" shapeRendering="crispEdges">
      <defs>
        <path id="bt9-home-pine" d="M0 0h1v3h1v3h1v2H2v2h2v2h1v2H3v2h2v2h2v2H4v2h3v2h2v2H1v5h-2v-5h-7v-2h2v-2h3v-2h-3v-2h2v-2h2v-2h-2v-2h1v-2h2V8h-1V6h1V3h1z"/>
      </defs>
      <path fill="#eda582" d="M0 0h352v64H0z"/>
      <path fill="#f7bc8d" d="M0 7h352v57H0z"/>
      <path fill="#ffd19a" d="M0 17h352v47H0z"/>
      <path fill="#ffdfab" d="M0 26h352v38H0z"/>
      <circle cx="195" cy="26" r="17" fill="#fff6c7"/>
      <path fill="#ffebbe" d="M17 10h24V8h11V5h12v3h7v2h31v1H17zM248 13h14V9h13V7h9v3h7v3h31v1h-74zM130 19h22v-2h13v2h20v1h-55zM63 16h25v1H63zM206 23h30v1h-30z"/>
      <path fill="#d99972" d="M0 31l45-17 28 14 36-10 42 15 18-5 31 11 26-18 12 6 25-13 48 21 41-10v39H0z"/>
      <path fill="#a17869" d="M0 39l38-26 39 15 19-8 12 6 19-11 14 11 15 4 25 9 28-3 30-14 10 2 23-13 29 16 33-6 18 8v35H0z"/>
      <path fill="#ffdbab" d="M109 26l18-11 14 11-14-7-3 4-2-2zM249 24l23-13 20 11-20-7-6 6 1-4zM20 25l18-12 14 6-13-2-6 4 1-3z"/>
      <path fill="#768478" d="M0 28l57-7 63 14 17-5 28 7 32 4 31-8 21 2 26-12 20 7 57-10v44H0z"/>
      <path fill="#edaf7c" d="M74 40h235v24H74z"/>
      <path fill="#ffdd97" d="M165 40h61v1h-61zM181 42h28v2h-28zM174 46h42v1h-42zM183 49h23v2h-23zM166 53h44v1h-44zM182 57h27v2h-27zM158 62h50v1h-50z"/>
      <path stroke="#c48461" d="M131 44h32m-12 4h28m32-3h30m-36 7h9m-55 4h25m-42 4h34"/>
      <path fill="#42695d" d="M0 19l59 10 22 6 29-2 36 8h30l-17 3h-36l31 5h17l-27 6-7 9H0zM352 17l-55 13-38 4-22 6-27 2 32 2 16 5 94 4z"/>
      <g fill="#34594f">
        {Array.from({length:43},(_,i) => {
          const x = i<23 ? i*6 : 239+(i-23)*6
          const scale = .34+(i*17%9)*.033
          return <use key={x} href="#bt9-home-pine" transform={`translate(${x} ${47-Math.abs(x-183)*.076-scale*27}) scale(${scale})`} />
        })}
      </g>
      <g fill="#203f38">
        {trees.map(([x,y,s]) => <use key={x} href="#bt9-home-pine" transform={`translate(${x} ${y}) scale(${s})`} />)}
        <path d="M0 39l55 1 55 12 38 4 34 8H0zM352 36l-78 9-26 5-32 2 18 3-50 9h168zM150 10h3v1h2v-1h3v1h-2v1h-4v-1h-2zM161 7h2v1h2V7h2v1h-1v1h-4V8h-1zM169 12h2v1h2v-1h2v1h-1v1h-4v-1h-1z"/>
      </g>
    </svg>
  )
}



export default function CommunityHome({ topics = [], posts = [], onSelect }) {
  // A directory preview, not a separate board or a new dataset.
  const enterBoard = () => onSelect('Tất cả')
  const knownTopics = [...new Set(topics)].filter(topic => topic !== 'Tất cả')
  const codeTopics = knownTopics.filter(topic => ['React', 'JavaScript'].includes(topic))
  const designTopics = knownTopics.filter(topic => ['UI/UX', 'Công nghệ'].includes(topic))
  const otherTopics = knownTopics.filter(topic => !codeTopics.includes(topic) && !designTopics.includes(topic))
  const groups = [
    { title: 'Lập trình', links: codeTopics },
    { title: 'Thiết kế & công nghệ', links: designTopics },
    { title: 'Cộng đồng', links: ['Bảng tin chung', ...otherTopics] },
  ].filter(group => group.links.length)
  const score = post => (Number(post.likes) || 0) + (post.replies?.length || 0)
  const popular = [...posts].sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)) || score(b) - score(a)).slice(0, 2)
  const totalReplies = posts.reduce((sum, post) => sum + (post.replies?.length || 0), 0)
  const totalImages = posts.filter(post => post.image).length

  return (
    <section className="bt9-community-home bt9-matrix-home" aria-labelledby="bt9-home-title">
      <header className="bt9-home-heading">
        <HomeBanner />
        <span className="bt9-home-kicker">LETTERS / COMMUNITY 4.1</span>
        <h1 id="bt9-home-title">Letters Social Mini<span>.</span></h1>
        <p>Diễn đàn thực hành · Ứng dụng Web</p>
      </header>
      <section className="bt9-home-intro" aria-labelledby="bt9-about-title">
        <h2 id="bt9-about-title">Về Letters</h2>
        <p>Không gian chia sẻ kiến thức, thảo luận và hỏi đáp. Khám phá các chủ đề và tham gia bảng tin chung.</p>
        <button type="button" onClick={enterBoard}>[ Vào bảng tin chung ↗ ]</button>
      </section>
      <section className="bt9-matrix-panel" aria-labelledby="bt9-matrix-title">
        <h2 id="bt9-matrix-title">Diễn đàn</h2>
        <nav className="bt9-matrix-groups" aria-label="Danh mục diễn đàn">
          {groups.map(group => (
            <div className="bt9-matrix-group" key={group.title}>
              <h3>{group.title}</h3>
              {group.links.map(topic => <button type="button" key={topic} onClick={enterBoard}>{topic}</button>)}
            </div>
          ))}
        </nav>
      </section>
      <section className="bt9-matrix-panel" aria-labelledby="bt9-popular-title">
        <h2 id="bt9-popular-title">Bài thảo luận nổi bật</h2>
        {popular.length ? <div className="bt9-matrix-threads">
          {popular.map(post => (
            <button type="button" className="bt9-matrix-thread" key={post.id} onClick={enterBoard}>
              <strong>{post.topic || 'Thảo luận chung'}</strong>
              {post.image && <img src={post.image} alt={post.imageAlt || 'Ảnh bài viết'} loading="lazy" />}
              <span className="bt9-matrix-copy"><b>{post.author}: </b>{post.content}</span>
              <small>{Number(post.likes) || 0} thích · {post.replies?.length || 0} trả lời</small>
            </button>
          ))}
        </div> : <p className="bt9-matrix-empty">Chưa có bài thảo luận.</p>}
      </section>
      <section className="bt9-matrix-panel" aria-labelledby="bt9-matrix-stats-title">
        <h2 id="bt9-matrix-stats-title">Thống kê bảng tin</h2>
        <div className="bt9-matrix-stats">
          <span><b>Bài viết:</b> {posts.length}</span>
          <span><b>Phản hồi:</b> {totalReplies}</span>
          <span><b>Bài có ảnh:</b> {totalImages}</span>
        </div>
      </section>
    </section>
  )
}
