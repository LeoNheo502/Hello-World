import { forumPosts } from '../data/forumPosts'

// Only browser-local demo data. There is no API, account, or shared database.
const STORAGE_KEY = 'udw:letters-social:bt6:v1'
const demoPostsById = new Map(forumPosts.map(post => [post.id, post]))

function sanitizeReplies(rawReplies) {
  if (!Array.isArray(rawReplies)) return []
  const cleaned = []
  for (const reply of rawReplies) {
    if (
      reply &&
      typeof reply === 'object' &&
      typeof reply.id === 'number' &&
      Number.isFinite(reply.id) &&
      typeof reply.author === 'string' &&
      reply.author.trim().length > 0 &&
      typeof reply.content === 'string' &&
      reply.content.trim().length > 0 &&
      typeof reply.time === 'string'
    ) {
      cleaned.push({
        id: reply.id,
        author: reply.author,
        content: reply.content,
        time: reply.time,
      })
    }
  }
  return cleaned
}

export function loadForumState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { posts: forumPosts, likedIds: [] }
    const saved = JSON.parse(raw)
    if (saved?.version !== 1 || !Array.isArray(saved.userPosts)) {
      return { posts: forumPosts, likedIds: [] }
    }

    const deletedIds = new Set(
      Array.isArray(saved.deletedIds)
        ? saved.deletedIds.filter(id => typeof id === 'number' && Number.isFinite(id))
        : []
    )
    const likedDemoPosts =
      saved.demoLikes && typeof saved.demoLikes === 'object' && !Array.isArray(saved.demoLikes)
        ? saved.demoLikes
        : {}
    const demoReplies =
      saved.demoReplies && typeof saved.demoReplies === 'object' && !Array.isArray(saved.demoReplies)
        ? saved.demoReplies
        : {}

    const demos = forumPosts
      .filter(post => !deletedIds.has(post.id))
      .map(post => {
        const likes = likedDemoPosts[post.id]
        const nextLikes = Number.isSafeInteger(likes) && likes >= 0 ? likes : post.likes
        const replies = sanitizeReplies(demoReplies[post.id])
        return {
          ...post,
          likes: nextLikes,
          ...(replies.length > 0 ? { replies } : {}),
        }
      })

    const userPosts = saved.userPosts
      .filter(
        post =>
          post &&
          typeof post === 'object' &&
          typeof post.id === 'number' &&
          Number.isFinite(post.id) &&
          !demoPostsById.has(post.id) &&
          typeof post.author === 'string' &&
          typeof post.content === 'string' &&
          typeof post.topic === 'string' &&
          Number.isSafeInteger(post.likes) &&
          post.likes >= 0
      )
      .slice(0, 150)
      .map(post => {
        const { replies: rawReplies, ...rest } = post
        const replies = sanitizeReplies(rawReplies)
        return replies.length > 0 ? { ...rest, replies } : rest
      })

    const posts = [...userPosts, ...demos]
    const validIds = new Set(posts.map(post => post.id))
    const rawLikedIds = Array.isArray(saved.likedIds) ? saved.likedIds : []
    const likedIds = Array.from(
      new Set(rawLikedIds.filter(id => typeof id === 'number' && Number.isFinite(id) && validIds.has(id)))
    )

    return { posts, likedIds }
  } catch {
    // Storage can be blocked (private browsing) or contain invalid JSON.
    return { posts: forumPosts, likedIds: [] }
  }
}

export function saveForumState(posts, likedIds = []) {
  const currentIds = new Set(posts.map(post => post.id))
  const demoLikes = {}
  const demoReplies = {}

  for (const post of posts) {
    const original = demoPostsById.get(post.id)
    if (!original) continue
    if (original.likes !== post.likes) demoLikes[post.id] = post.likes
    if (Array.isArray(post.replies) && post.replies.length > 0) {
      demoReplies[post.id] = post.replies
    }
  }

  const cleanLikedIds = Array.from(
    new Set(
      (Array.isArray(likedIds) ? likedIds : []).filter(
        id => typeof id === 'number' && Number.isFinite(id) && currentIds.has(id)
      )
    )
  )

  const data = {
    version: 1,
    userPosts: posts.filter(post => !demoPostsById.has(post.id)),
    deletedIds: forumPosts.filter(post => !currentIds.has(post.id)).map(post => post.id),
    demoLikes,
    likedIds: cleanLikedIds,
    demoReplies,
  }
  // May throw QuotaExceededError; the caller displays the failure to the user.
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function loadForumPosts() {
  return loadForumState().posts
}

export function saveForumPosts(posts) {
  saveForumState(posts, [])
}
