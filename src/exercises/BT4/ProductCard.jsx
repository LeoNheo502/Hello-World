import { money } from '../products'

export default function ProductCard(props) {
  function handleClick() {
    props.onSelect({ name: props.name, price: props.price, description: props.description, category: props.category })
  }
  return (
    <article className="product-card">
      <h2>{props.name}</h2>
      <p><strong>Đơn giá:</strong> {money(props.price)}</p>
      <p><strong>Mô tả:</strong> {props.description}</p>
      <p><strong>Loại:</strong> {props.category}</p>
      <button type="button" onClick={handleClick}>Chọn sản phẩm</button>
    </article>
  )
}
