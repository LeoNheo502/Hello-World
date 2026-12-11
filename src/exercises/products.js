export const products = [
  { id: 'laptop', name: 'Laptop Dell', price: 15000000, description: 'Laptop dành cho lập trình viên', category: 'Laptop' },
  { id: 'phone', name: 'Samsung Galaxy', price: 8000000, description: 'Điện thoại thông minh', category: 'Điện thoại' },
  { id: 'mouse', name: 'Chuột Logitech', price: 500000, description: 'Chuột máy tính không dây', category: 'Phụ kiện' },
]
export const money = value => `${value.toLocaleString('vi-VN')} đ`
