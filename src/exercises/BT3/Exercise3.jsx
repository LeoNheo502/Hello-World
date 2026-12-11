import { useState } from 'react'
import StudentCard from './StudentCard'
import { products, money } from '../products'
import './exercise3.css'

function ProductCard({ name, price, description, category, onSelect }) {
  return (
    <button type="button" className="bt3-product" onClick={() => onSelect(price)}>
      <strong>{name}</strong>
      <span>Đơn giá: {money(price)}</span>
      <span>Mô tả: {description}</span>
      <span>Loại sản phẩm: {category}</span>
      <span className="bt3-action">+ Chọn sản phẩm</span>
    </button>
  )
}

export default function Exercise3() {
  const [total, setTotal] = useState(0)
  function handleSelect(price) { setTotal(prev => prev + price) }
  return (
    <section className="bt3">
      <p className="exercise-kicker">Bài thực hành 03 · Components & Props</p>
      <h1>Danh sách Sinh viên</h1>
      <div className="bt3-students">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index}>
            <StudentCard
              name="Nguyễn Ngọc Linh"
              major="Kỹ thuật Phần mềm"
              email="linh.nn@sv.edu.vn"
              phone="0901 234 501"
            />
            <StudentCard
              name="Trần Hoàng Minh"
              major="Khoa học Máy tính"
              email="minh.th@sv.edu.vn"
              phone="0901 234 502"
            />
          </div>
        ))}
      </div>
      <h2>Bài tập làm thêm — Danh sách sản phẩm</h2>
      <div className="bt3-grid">
        {products.map(({ id, ...product }) => <ProductCard key={id} {...product} onSelect={handleSelect} />)}
      </div>
      <p className="bt3-total" aria-live="polite">Tổng số tiền: {money(total)}</p>
    </section>
  )
}
