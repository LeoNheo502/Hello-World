import { useState } from 'react'
import ProductCard from './ProductCard'
import CartSummary from './CartSummary'
import { products } from '../products'
import './exercise4.css'

export default function Exercise4() {
  const [selectedProducts, setSelectedProducts] = useState([])
  function handleSelect(product) {
    setSelectedProducts(prev => [...prev, product])
  }
  function handleClear() { setSelectedProducts([]) }
  const total = selectedProducts.reduce((sum, product) => sum + product.price, 0)

  return (
    <section className="bt4">
      <p className="exercise-kicker">Bài thực hành 04 · State & Component Communication</p>
      <h1>SHOPPING CART MINI</h1>
      <h2>Danh sách sản phẩm</h2>
      <div className="product-grid">
        {products.map(({ id, ...product }) => <ProductCard key={id} {...product} onSelect={handleSelect} />)}
      </div>
      <CartSummary selectedProducts={selectedProducts} total={total} onClear={handleClear} />
    </section>
  )
}
