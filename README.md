# UDW — Ứng dụng Web / MĐ501274

Bản sao độc lập từ Hello-World. Giữ nguyên engine rừng ASCII, thêm menu chọn bài bằng React. Không ghi đè project portfolio gốc.

## Chạy local

Node.js 22.12+ (hoặc bản 22 mới hơn tương thích Vite 7).

```powershell
npm ci
npm run dev
```

- Trang chủ: `/#/` (hoặc URL gốc)
- Bài 3: `/#/bt3` — danh sách sinh viên và bài làm thêm sản phẩm.
- Bài 4: `/#/bt4` — Shopping Cart Mini.

## Thêm bài

1. Tạo `src/exercises/BT5/Exercise5.jsx` và CSS riêng nếu cần.
2. Thêm metadata vào `src/exercises/catalog.js`.
3. Import component trong `src/App.jsx`, thêm `bt5: Exercise5` vào `pages`.

Menu trang chủ và menu trong bài tự cập nhật. Hash navigation hỗ trợ mở link trực tiếp và back/forward, không cần React Router hoặc cấu hình rewrite server. State của bài được reset khi chuyển sang bài khác.

## Kiểm tra BT4

Mở bài: 0 sản phẩm, 0 đ. Chọn Laptop, Samsung, Chuột: 3 sản phẩm, 23.500.000 đ. Chọn Laptop lần nữa: 4 sản phẩm, 38.500.000 đ. Xóa giỏ: 0 sản phẩm, 0 đ.

## GitHub Pages

Tạo repo riêng và push lên `main`. Trong Settings > Pages chọn Source: GitHub Actions. Workflow `.github/workflows/static.yml` build và deploy `dist`. `base: './'` dùng được với repo có tên khác Hello-World. Link ví dụ: `https://<username>.github.io/<repo>/#/bt4`.

Không kèm node_modules, dist, .git hoặc spec của portfolio gốc. Chỉ bài 3 và 4 được tích hợp vì đây là hai đề thực hành có trong tài liệu gửi kèm.
