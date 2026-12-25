import { forumPosts as originals, TOPICS } from '../../BT6/data/forumPosts'

export { TOPICS }

// Keep each image and its post number. Other authors join a related discussion.
const byId = new Map(originals.map(post => [post.id, post]))
function comment(id, time, content) {
  return { id, author: byId.get(id).author, time, content, sample: true }
}

const threads = {
  21: {
    content: 'Dán ghi chú vào form bị 251/250 như trong ảnh. Nên chặn ký tự cuối hay để người viết tự rút gọn? Mình sợ cắt tự động sẽ làm mất ý của cả câu.',
    replies: [
      comment(22, '16:45', 'Cho mình dán hết nhé. Nếu bị cắt mất câu cuối mà không biết thì mình còn phải quay lại tìm bản gốc.'),
      comment(14, '16:51', 'Mình sẽ giữ nguyên nội dung, đổi màu bộ đếm và ghi ngay dưới ô là “Cần bớt 1 ký tự”.'),
      comment(16, '16:58', 'Nhớ thử cả lúc xóa bớt nha. Về đúng 250 thì thông báo lỗi phải biến mất ngay.'),
      comment(13, '17:04', 'Mình vừa thử ba mốc 249, 250, 251. Cũng nên thử dán một đoạn có dấu cách thừa ở cuối rồi kiểm tra lại sau khi trim().'),
    ],
  },
  15: {
    content: 'Mình dùng trim() rồi gộp khoảng trắng như hình. Có cách nào giữ lại chỗ xuống dòng không? Mình dán hai đoạn văn mà khi đăng lên thì chúng dính liền vào nhau.',
    replies: [
      comment(11, '15:42', 'Nếu đang dùng /\\s+/g thì nó khớp cả dấu xuống dòng đấy. Đổi thành /[ \\t]+/g để chỉ gộp dấu cách và tab thử xem.'),
      comment(23, '16:55', 'Nếu ai đó dán code thì gộp dấu cách cũng làm mất thụt dòng. Mình chỉ gộp ở ô tên, còn nội dung thì trim() hai đầu thôi.'),
    ],
  },
  10: {
    content: 'Lúc bấm Thích, mình đã sao chép mảng rồi thì có cần sao chép cả bài viết bên trong không? Mình đang thử áp dụng cách thêm bài bằng [newPost, ...prev] trong ảnh cho trường hợp sửa bài.',
    replies: [
      comment(19, '16:15', 'Có nhé. Mình thử [...posts] rồi tăng likes ở phần tử đầu tiên, quay lại xem mảng cũ thì số lượt thích cũng tăng theo.'),
      comment(6, '16:19', 'Mình dùng map(), đến đúng id thì trả về { ...post, likes: post.likes + 1 }. Những bài còn lại giữ nguyên.'),
      comment(17, '16:24', 'Mẹo kiểm tra nhanh là so sánh bài vừa sửa với bản cũ bằng ===. Hai bản của bài đó phải khác nhau, còn bài kế bên vẫn có thể trùng nhau.'),
    ],
  },
  9: {
    content: 'Từ màn hình 1440px xuống 390px, mọi người đưa ô tìm kiếm đi đâu để vẫn đủ chỗ cho tên tài khoản?',
    replies: [
      comment(24, '17:05', 'Mình để logo và tài khoản ở hàng đầu. Ô tìm kiếm xuống hàng riêng, rộng hết màn hình để vẫn đọc được từ khóa dài.'),
    ],
  },
  8: {
    content: 'Hai bản trong ảnh có cùng nội dung. Ở bản bên phải mình kéo nhãn sát ô nhập và tăng khoảng cách giữa các nhóm. Mọi người có thấy dễ tìm nút đăng hơn không?',
    replies: [
      comment(12, '15:05', 'Có, ở bản bên trái mình cứ tưởng nút cuối thuộc ô ngay phía trên. Bên phải nhìn ra ngay nó dùng cho cả form.'),
      comment(5, '15:11', 'Mình thích bản bên phải hơn. Nếu đặt thêm nút Hủy thì để sát nút Đăng, cách cả hai ra khỏi phần nhập là vừa.'),
    ],
  },
  7: {
    content: 'Đoạn map() trong ảnh dùng key={post.id}. Nếu thay bằng vị trí trong mảng thì lúc lọc bảng tin sẽ có gì khác?',
    replies: [
      comment(18, '16:05', 'Thử mở ô trả lời của bài thứ hai, gõ vài chữ rồi lọc mất bài đầu. Dùng vị trí làm key có thể khiến bản nháp nhảy sang bài khác.'),
    ],
  },
  4: {
    content: 'Mình phác ba bước Input → State → Output cho nút Thích. Bấm xong, ngoài đổi màu tim thì nên thay đổi gì nữa?',
    replies: [
      comment(20, '16:25', 'Cho con số bên cạnh tim tăng ngay, và đổi chữ Thích thành Đã thích. Nhìn vậy mình biết lần bấm vừa rồi có tác dụng.'),
      comment(2, '16:31', 'Lúc bỏ thích thì nhớ trừ lại một lượt. Mình từng gặp nút đổi màu rồi mà con số vẫn đứng yên.'),
    ],
  },
  1: {
    content: 'Theo sơ đồ này, nếu cả Header và PostCard đều cần số lượt thích thì nên đặt state ở đâu?',
    replies: [
      comment(3, '10:08', 'Đặt ở component cha chung rồi truyền xuống bằng props. PostCard nhận thêm hàm xử lý để báo lên cha khi có người bấm Thích.'),
    ],
  },
}

export const forumPosts = originals.filter(post => post.image).map(post => ({
  ...post,
  ...threads[post.id],
}))
