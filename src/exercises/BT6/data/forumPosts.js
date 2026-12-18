import { initialPosts } from '../../BT5/data/posts'
import reactBoard from '../assets/react-board.svg'
import uxNotes from '../assets/ux-notes.svg'
import arrayMap from '../assets/array-map.svg'
import spacingStudy from '../assets/spacing-study.svg'
import responsiveCheck from '../assets/responsive-check.svg'
import immutableState from '../assets/immutable-state.svg'
import textCleanup from '../assets/text-cleanup.svg'
import formValidation from '../assets/form-validation.svg'

// Keep the original five posts from BT05; give each one a category for filtering.
const originalTopics = {
  1: 'React',
  2: 'JavaScript',
  3: 'React',
  4: 'UI/UX',
  5: 'Chia sẻ học tập',
}

const originalPosts = initialPosts.map(post => ({
  ...post,
  topic: originalTopics[post.id],
  ...(post.id === 1 ? { image: reactBoard, imageAlt: 'Sơ đồ học React' } : {}),
  ...(post.id === 4 ? { image: uxNotes, imageAlt: 'Ghi chú về giao diện UI/UX' } : {}),
}))

// More fictional, local demo data; no API or database is involved.
// Stable IDs help React's key prop and let filters work consistently.
const addedPosts = [
  { id: 6, author: 'Nguyễn Minh Anh', time: '14:05', topic: 'React', content: 'Mình vừa tách phần Header và PostCard thành các component độc lập. Đọc code dễ hơn hẳn.', likes: 8 },
  { id: 7, author: 'Trần Quốc Bảo', time: '14:15', topic: 'JavaScript', content: 'Thử dùng map() để chuyển mảng dữ liệu thành danh sách. Nhớ thêm key ổn định nhé.', likes: 5, image: arrayMap, imageAlt: 'Minh họa map() chuyển mảng dữ liệu thành ba thẻ bài viết' },
  { id: 8, author: 'Phạm Thu Hà', time: '14:25', topic: 'UI/UX', content: 'Khoảng trắng giữa các nhóm thông tin giúp mắt tìm nút thao tác nhanh hơn.', likes: 14, image: spacingStudy, imageAlt: 'So sánh bố cục chật và bố cục có khoảng trắng hợp lý' },
  { id: 9, author: 'Lê Hoài Nam', time: '14:35', topic: 'Chia sẻ học tập', content: 'Mẹo học hôm nay: sau mỗi tính năng, thử lại trên màn hình điện thoại trước khi commit.', likes: 6, image: responsiveCheck, imageAlt: 'Bản phác thảo giao diện trên máy tính và điện thoại' },
  { id: 10, author: 'Võ Gia Huy', time: '14:45', topic: 'React', content: 'useState quản lý dữ liệu đang hiển thị. Đừng sửa trực tiếp mảng posts, hãy tạo mảng mới.', likes: 11, image: immutableState, imageAlt: 'So sánh sửa trực tiếp mảng và cập nhật state bất biến' },
  { id: 11, author: 'Đặng Quỳnh Như', time: '14:55', topic: 'JavaScript', content: 'filter() rất tiện cho thanh tìm kiếm. Kết hợp includes() để lọc theo từ khóa.', likes: 7 },
  { id: 12, author: 'Nguyễn Khánh Linh', time: '15:05', topic: 'UI/UX', content: 'Mình thử bố cục forum với đường viền mảnh, metadata gọn và ảnh đính kèm dạng thumbnail.', likes: 10 },
  { id: 13, author: 'Bùi Nhật Long', time: '15:15', topic: 'Chia sẻ học tập', content: 'Trước khi push GitHub, nhớ chạy npm run build để kiểm tra ứng dụng.', likes: 4 },
  { id: 14, author: 'Lý Anh Khoa', time: '15:25', topic: 'React', content: 'Controlled Form dùng value và onChange. Gõ đến đâu, React cập nhật state đến đó.', likes: 13 },
  { id: 15, author: 'Hoàng Ngọc Mai', time: '15:35', topic: 'JavaScript', content: 'Mình vừa dùng trim() để loại khoảng trắng dư trước khi kiểm tra nội dung form.', likes: 6, image: textCleanup, imageAlt: 'Ví dụ chuẩn hóa dấu cách bằng trim() và replace()' },
  { id: 16, author: 'Trần Phương Uyên', time: '15:45', topic: 'UI/UX', content: 'Một bộ lọc dễ hiểu nên cho biết có bao nhiêu bài thuộc từng chủ đề.', likes: 12 },
  { id: 17, author: 'Phan Quốc Huy', time: '15:55', topic: 'Chia sẻ học tập', content: 'Đã ghi lại cách xem Console khi component mount và unmount để chuẩn bị trả lời trên lớp.', likes: 3 },
  { id: 18, author: 'Nguyễn Minh Anh', time: '16:05', topic: 'React', content: 'useEffect đồng bộ tiêu đề tab với số lượng bài viết; bấm Like không làm tăng số bài.', likes: 16 },
  { id: 19, author: 'Trần Quốc Bảo', time: '16:15', topic: 'JavaScript', content: 'Array spread [...prev] giữ state cũ không bị thay đổi trực tiếp khi thêm bài.', likes: 9 },
  { id: 20, author: 'Phạm Thu Hà', time: '16:25', topic: 'UI/UX', content: 'Màu chữ xanh đậm trên nền giấy sáng giúp phần đọc dài đỡ mỏi mắt.', likes: 15 },
  { id: 21, author: 'Đỗ Tuấn Minh', time: '16:35', topic: 'Chia sẻ học tập', content: 'Hôm nay nhóm mình kiểm tra thao tác nhập 250 ký tự và thông báo lỗi dưới ô nội dung.', likes: 5, image: formValidation, imageAlt: 'Biểu mẫu báo lỗi khi vượt quá 250 ký tự' },
  { id: 22, author: 'Vũ Ngọc Hạnh', time: '16:45', topic: 'Chia sẻ học tập', content: 'Ai đang học về Git có thể thử tạo commit nhỏ cho từng chức năng để dễ kiểm tra lịch sử.', likes: 7 },
  { id: 23, author: 'Lê Hoài Nam', time: '16:55', topic: 'JavaScript', content: 'Có thể normalize chuỗi và bỏ dấu tiếng Việt để tìm cả "Nguyễn" bằng từ khóa "nguyen".', likes: 8 },
  { id: 24, author: 'Nguyễn Khánh Linh', time: '17:05', topic: 'UI/UX', content: 'Đề xuất gom các công cụ tìm kiếm, lọc chủ đề và góp ý vào cùng khu vực quản lý bảng tin.', likes: 18 },
]

export const TOPICS = ['React', 'JavaScript', 'UI/UX', 'Chia sẻ học tập']

// Newer sample posts first, followed by the unchanged posts from BT05.
export const forumPosts = [...addedPosts].reverse().concat(originalPosts)
