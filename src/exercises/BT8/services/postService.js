const API_URL = 'https://jsonplaceholder.typicode.com/posts'

const demoPosts = {
  1: {
    author: 'Nguyễn Minh Anh',
    topic: 'React',
    content: 'Mình vừa tách PostCard thành component riêng, giờ chỉnh cách hiển thị bài viết thuận tiện hơn. · Ghi chú thử nghiệm 01',
  },
  2: {
    author: 'Trần Quốc Bảo',
    topic: 'JavaScript',
    content: 'Dùng map() để biến danh sách bài viết thành các thẻ hiển thị khá gọn. Nhớ giữ key ổn định cho từng bài nhé. · Ghi chú thử nghiệm 02',
  },
  3: {
    author: 'Lê Hoài Nam',
    topic: 'UI/UX',
    content: 'Mình dời ô tìm kiếm xuống một hàng riêng trên điện thoại, giờ tìm bài và thao tác dễ hơn hẳn. · Ghi chú thử nghiệm 03',
  },
  4: {
    author: 'Phạm Thu Hà',
    topic: 'Chia sẻ học tập',
    content: 'Sau khi gọi dữ liệu, hiển thị trạng thái đang tải giúp mọi người biết bảng tin vẫn đang cập nhật. · Ghi chú thử nghiệm 04',
  },
  5: {
    author: 'Võ Gia Huy',
    topic: 'Công nghệ',
    content: 'Bản ghi này đi qua luồng API minh họa; để bài viết được lưu thật thì ứng dụng cần một máy chủ phía sau. · Ghi chú thử nghiệm 05',
  },
}

export async function getPosts(signal) {
  const response = await fetch(`${API_URL}?_limit=5`, { signal })
  if (!response.ok) throw new Error(`Không tải được bài viết (HTTP ${response.status})`)
  const data = await response.json()
  if (!Array.isArray(data)) throw new Error('Dữ liệu API không hợp lệ')
  return data.map(item => {
    const sample = demoPosts[item.id]
    return {
      id: `api-${item.id}`,
      author: sample?.author || `Thành viên ${item.userId}`,
      topic: sample?.topic || 'Công nghệ',
      content: sample?.content || item.body,
      time: 'API',
      likes: 0,
      liked: false,
      replies: [],
      comments: [],
      source: 'api',
    }
  })
}

export async function sendPost(post, signal) {
  const response = await fetch(API_URL, {
    method: 'POST', signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: post.topic, body: post.content, userId: 1 }),
  })
  if (!response.ok) throw new Error(`Gửi bài viết thất bại (HTTP ${response.status})`)
  return response.json()
}
