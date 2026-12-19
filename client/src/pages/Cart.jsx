import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../utils/format.js';
import ProductImage from '../components/ProductImage.jsx';

const FREE_SHIPPING = 100;
const FLAT_SHIPPING = 8;
const TAX_RATE = 0.07;

export default function Cart() {
  const { items, setQuantity, removeItem, subtotal } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container section empty-state">
        <span className="empty-icon" aria-hidden="true">
          🛒
        </span>
        <h1>Your cart is empty</h1>
        <p>Find something you love in the shop.</p>
        <Link to="/shop" className="btn btn-primary">
          Browse products
        </Link>
      </div>
    );
  }

  const shipping = subtotal >= FREE_SHIPPING ? 0 : FLAT_SHIPPING;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + shipping + tax) * 100) / 100;

  return (
    <div className="container section">
      <h1>Shopping cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <div className="cart-item" key={item._id}>
              <ProductImage src={item.image} alt={item.name} className="cart-thumb" />
              <div className="cart-item-info">
                <Link to={`/product/${item._id}`} className="cart-item-name">
                  {item.name}
                </Link>
                <span className="muted">{money(item.price)} each</span>
              </div>
              <div className="qty-picker">
                <button
                  onClick={() => setQuantity(item._id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span>{item.quantity}</span>
                <button
                  onClick={() => setQuantity(item._id, item.quantity + 1)}
                  disabled={item.quantity >= item.stock}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <span className="cart-line-total">{money(item.price * item.quantity)}</span>
              <button
                className="icon-btn"
                onClick={() => removeItem(item._id)}
                aria-label={`Remove ${item.name}`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <aside className="summary-card">
          <h2>Order summary</h2>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{money(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>{shipping === 0 ? 'Free' : money(shipping)}</span>
          </div>
          <div className="summary-row">
            <span>Tax (7%)</span>
            <span>{money(tax)}</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>{money(total)}</span>
          </div>
          {subtotal < FREE_SHIPPING && (
            <p className="muted small">
              Add {money(FREE_SHIPPING - subtotal)} more for free shipping.
            </p>
          )}
          <button className="btn btn-primary btn-block btn-lg" onClick={() => navigate('/checkout')}>
            Checkout
          </button>
          <Link to="/shop" className="btn btn-ghost btn-block">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
