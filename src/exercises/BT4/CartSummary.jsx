import { money } from '../products'

export default function CartSummary({ selectedProducts, total, onClear }) {
  return (
    <section className="cart-summary">
      <h2>Giỏ hàng của bạn</h2>
      <div aria-live="polite">
        <p>Số sản phẩm đã chọn: {selectedProducts.length}</p>
        <h3>Tổng tiền: {money(total)}</h3>
      </div>
      <h3>Danh sách sản phẩm đã chọn:</h3>
      {selectedProducts.length === 0 ? <p>Chưa có sản phẩm nào.</p> : (
        <ul>{selectedProducts.map((product, index) => <li key={index}>{product.name} - {money(product.price)}</li>)}</ul>
      )}
      <button type="button" onClick={onClear}>Xóa giỏ hàng</button>
    </section>
  )
}
