import { forumPosts } from '../data/forumPosts'

// Only browser-local demo data. There is no API, account, or shared database.
const STORAGE_KEY = 'udw:letters-social:bt6:v1'
const demoPostsById = new Map(forumPosts.map(post => [post.id, post]))

export function loadForumPosts() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return forumPosts
    const saved = JSON.parse(raw)
    if (saved?.version !== 1 || !Array.isArray(saved.userPosts)) return forumPosts

    const deletedIds = new Set(Array.isArray(saved.deletedIds) ? saved.deletedIds : [])
    const likedDemoPosts = saved.demoLikes && typeof saved.demoLikes === 'object' ? saved.demoLikes : {}
    const demos = forumPosts.filter(post => !deletedIds.has(post.id)).map(post => {
      const likes = likedDemoPosts[post.id]
      return Number.isSafeInteger(likes) && likes >= 0 ? { ...post, likes } : post
    })
    const userPosts = saved.userPosts.filter(post =>
      post && typeof post.id === 'number' && !demoPostsById.has(post.id) &&
      typeof post.author === 'string' && typeof post.content === 'string' &&
      typeof post.topic === 'string' && Number.isSafeInteger(post.likes) && post.likes >= 0
    ).slice(0, 150)
    return [...userPosts, ...demos]
  } catch {
    // Storage can be blocked (private browsing) or contain invalid JSON.
    return forumPosts
  }
}

export function saveForumPosts(posts) {
  const currentIds = new Set(posts.map(post => post.id))
  const demoLikes = {}
  for (const post of posts) {
    const original = demoPostsById.get(post.id)
    if (original && original.likes !== post.likes) demoLikes[post.id] = post.likes
  }
  const data = {
    version: 1,
    userPosts: posts.filter(post => !demoPostsById.has(post.id)),
    deletedIds: forumPosts.filter(post => !currentIds.has(post.id)).map(post => post.id),
    demoLikes,
  }
  // May throw QuotaExceededError; the caller displays the failure to the user.
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}
