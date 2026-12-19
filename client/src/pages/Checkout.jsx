import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../utils/format.js';
import Alert from '../components/Alert.jsx';
import ProductImage from '../components/ProductImage.jsx';

const FREE_SHIPPING = 100;
const FLAT_SHIPPING = 8;
const TAX_RATE = 0.07;

export default function Checkout() {
  const { user, token } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    address: '',
    city: '',
    postalCode: '',
    country: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const shipping = subtotal >= FREE_SHIPPING ? 0 : FLAT_SHIPPING;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + shipping + tax) * 100) / 100;

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const order = await api('/orders', {
        method: 'POST',
        token,
        body: {
          items: items.map((item) => ({ productId: item._id, quantity: item.quantity })),
          shippingAddress: form,
          paymentMethod
        }
      });
      clearCart();
      navigate(`/orders/${order._id}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container section empty-state">
        <span className="empty-icon" aria-hidden="true">
          🧾
        </span>
        <h1>Nothing to check out</h1>
        <p>Your cart is empty.</p>
        <Link to="/shop" className="btn btn-primary">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="container section">
      <h1>Checkout</h1>
      <div className="checkout-layout">
        <form className="checkout-form card" onSubmit={submit}>
          <h2>Shipping address</h2>
          <Alert>{error}</Alert>

          <div className="form-grid">
            <label className="field span-2">
              <span>Full name</span>
              <input value={form.fullName} onChange={update('fullName')} required />
            </label>
            <label className="field span-2">
              <span>Street address</span>
              <input value={form.address} onChange={update('address')} required placeholder="221B Baker Street" />
            </label>
            <label className="field">
              <span>City</span>
              <input value={form.city} onChange={update('city')} required />
            </label>
            <label className="field">
              <span>Postal code</span>
              <input value={form.postalCode} onChange={update('postalCode')} required />
            </label>
            <label className="field span-2">
              <span>Country</span>
              <input value={form.country} onChange={update('country')} required />
            </label>
          </div>

          <h2>Payment</h2>
          <div className="payment-options">
            {[
              { value: 'card', label: '💳 Card' },
              { value: 'paypal', label: '🅿️ PayPal' },
              { value: 'cash', label: '💵 Cash on delivery' }
            ].map((option) => (
              <label
                key={option.value}
                className={`payment-option ${paymentMethod === option.value ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={option.value}
                  checked={paymentMethod === option.value}
                  onChange={() => setPaymentMethod(option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
          <p className="muted small">This is a demo store – no real payment is processed.</p>

          <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? 'Placing order…' : `Place order · ${money(total)}`}
          </button>
        </form>

        <aside className="summary-card">
          <h2>Your order</h2>
          <ul className="summary-items">
            {items.map((item) => (
              <li key={item._id}>
                <ProductImage src={item.image} alt={item.name} className="summary-thumb" />
                <span className="summary-item-name">
                  {item.name} <span className="muted">× {item.quantity}</span>
                </span>
                <span>{money(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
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
          <Link to="/cart" className="btn btn-ghost btn-block">
            ← Back to cart
          </Link>
        </aside>
      </div>
    </div>
  );
}
