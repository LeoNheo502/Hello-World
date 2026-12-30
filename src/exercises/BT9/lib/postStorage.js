import { forumPosts } from '../../BT8/data/forumPosts'

import { defaultProfile } from '../../BT8/lib/members'
import { normalizeLocation } from './location'

// This profile belongs to the local demo, without server authentication.
const STORAGE_KEY = 'udw:letters-social:bt9:v3'
const isApiId = id => typeof id === 'string' && /^api-\d+$/.test(id)
const isPostId = id => (typeof id === 'number' && Number.isFinite(id)) || (typeof id === 'string' && id.startsWith('local-')) || isApiId(id)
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
        mine: reply.mine === true,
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
    if (!raw) return { posts: forumPosts, likedIds: [], profile: defaultProfile, authenticated: true }
    const saved = JSON.parse(raw)
    if (![1, 2, 3].includes(saved?.version) || !Array.isArray(saved.userPosts)) {
      return { posts: forumPosts, likedIds: [], profile: defaultProfile, authenticated: true }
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

    const deletedApiIds = [...new Set((Array.isArray(saved.deletedApiIds) ? saved.deletedApiIds : []).filter(isApiId))]
    const pinnedDemoIds = new Set(Array.isArray(saved.pinnedDemoIds) ? saved.pinnedDemoIds : [])
    const demos = forumPosts
      .filter(post => !deletedIds.has(post.id))
      .map(post => {
        const likes = likedDemoPosts[post.id]
        const nextLikes = Number.isSafeInteger(likes) && likes >= 0 ? likes : post.likes
        // Static comments are rebuilt from the source, never appended to their own saved copies.
        const replies = [...post.replies, ...sanitizeReplies(demoReplies[post.id])]
        if (saved.version === 1) {
          // Bring personal replies to the 16 former text posts into their new threads once.
          for (const sample of post.replies) {
            replies.push(...sanitizeReplies(demoReplies[sample.id]))
          }
        }
        return {
          ...post,
          likes: nextLikes,
          pinned: pinnedDemoIds.has(post.id),
          replies,
        }
      })

    const userPosts = saved.userPosts
      .filter(
        post =>
          post &&
          typeof post === 'object' &&
          isPostId(post.id) &&
          !demoPostsById.has(post.id) &&
          !deletedApiIds.includes(post.id) &&
          (!isApiId(post.id) || post.source === 'api') &&
          typeof post.author === 'string' &&
          typeof post.content === 'string' &&
          typeof post.topic === 'string' &&
          Number.isSafeInteger(post.likes) &&
          post.likes >= 0
      )
      .map(post => {
        const { replies: rawReplies, location: rawLocation, ...rest } = post
        const location = normalizeLocation(rawLocation)
        if (location) rest.location = location
        const replies = sanitizeReplies(rawReplies)
        return replies.length > 0 ? { ...rest, replies } : rest
      })

    const posts = [...userPosts, ...demos]
    const validIds = new Set(posts.map(post => post.id))
    const rawLikedIds = Array.isArray(saved.likedIds) ? saved.likedIds : []
    const likedIds = Array.from(
      new Set(rawLikedIds.filter(id => isPostId(id) && validIds.has(id)))
    )

    const { profile } = saved
    const validProfile = profile && ['name', 'handle', 'bio', 'banner'].every(key => typeof profile[key] === 'string')
    return {
      posts,
      likedIds,
      deletedApiIds,
      profile: validProfile ? profile : defaultProfile,
      authenticated: saved.version < 3 || saved.authenticated === true,
    }
  } catch {
    // Storage can be blocked (private browsing) or contain invalid JSON.
    return { posts: forumPosts, likedIds: [], profile: defaultProfile, authenticated: true }
  }
}

export function saveForumState(posts, likedIds, profile, authenticated, deletedApiIds = []) {
  const currentIds = new Set(posts.map(post => post.id))
  const demoLikes = {}
  const demoReplies = {}

  for (const post of posts) {
    const original = demoPostsById.get(post.id)
    if (!original) continue
    if (original.likes !== post.likes) demoLikes[post.id] = post.likes
    const added = post.replies.filter(reply => !reply.sample)
    if (added.length) demoReplies[post.id] = added
  }

  const cleanLikedIds = Array.from(
    new Set(
      (Array.isArray(likedIds) ? likedIds : []).filter(
        id => isPostId(id) && currentIds.has(id)
      )
    )
  )

  const data = {
    version: 3,
    profile,
    authenticated,
    userPosts: posts.filter(post => !demoPostsById.has(post.id)),
    deletedIds: forumPosts.filter(post => !currentIds.has(post.id)).map(post => post.id),
    demoLikes,
    pinnedDemoIds: posts.filter(post => demoPostsById.has(post.id) && post.pinned === true).map(post => post.id),
    deletedApiIds: [...new Set(deletedApiIds.filter(isApiId))],
    likedIds: cleanLikedIds,
    demoReplies,
  }
  // May throw QuotaExceededError; the caller displays the failure to the user.
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}
