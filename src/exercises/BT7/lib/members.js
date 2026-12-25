export const defaultProfile = { name: 'Lưu Đức Hoàng', handle: 'hoang_udw', bio: '', banner: 'sunset' }

export function normalizeSearch(value) {
  return value.toLocaleLowerCase('vi-VN').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
}

export function memberOf(post, profile) {
  if (post.mine) return profile
  const handle = normalizeSearch(post.author).replace(/[^a-z0-9]/g, '')
  return { name: post.author, handle: handle || 'user_' + post.id, banner: 'dawn' }
}

export function matches(post, query, profile) {
  if (!query) return true
  const member = memberOf(post, profile)
  if (query.startsWith('u/')) return member.handle.startsWith(query.slice(2))
  if (query.startsWith('#')) return normalizeSearch(post.topic || '').includes(query.slice(1).trim())
  return normalizeSearch([post.author, member.name, member.handle, post.topic, post.content].join(' ')).includes(query)
}
