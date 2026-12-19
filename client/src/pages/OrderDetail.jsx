import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate, money, shortOrderId } from '../utils/format.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Alert from '../components/Alert.jsx';
import OrderTimeline from '../components/OrderTimeline.jsx';
import ProductImage from '../components/ProductImage.jsx';

export default function OrderDetail() {
  const { id } = useParams();
  const { token, user } = useAuth();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [justPlaced, setJustPlaced] = useState(Boolean(location.state?.justPlaced));
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    api(`/orders/${id}`, { token })
      .then((data) => active && setOrder(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, token]);

  const cancelOrder = async () => {
    if (!window.confirm('Cancel this order? Reserved stock will be released.')) return;
    setCancelling(true);
    setError('');
    try {
      const updated = await api(`/orders/${id}/cancel`, { method: 'PATCH', token });
      setOrder((prev) => ({ ...prev, ...updated }));
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton-detail" />
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="container section">
        <Alert>{error}</Alert>
        <Link to="/orders" className="btn btn-ghost">
          ← Back to orders
        </Link>
      </div>
    );
  }

  if (!order) return null;

  const isOwner = order.user?._id === user?._id;
  const canCancel = isOwner && ['pending', 'processing'].includes(order.status);

  return (
    <div className="container section">
      <Link to="/orders" className="text-link">
        ← Back to orders
      </Link>

      {justPlaced && (
        <Alert type="success">
          🎉 Thanks! Your order was placed successfully. You can track it below.
        </Alert>
      )}
      <Alert>{error}</Alert>

      <div className="page-head">
        <div>
          <h1>Order {shortOrderId(order._id)}</h1>
          <p className="muted">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="order-detail-grid">
        <div className="stack">
          <section className="card">
            <h2>Tracking</h2>
            <OrderTimeline order={order} />
            {canCancel && (
              <button className="btn btn-danger-ghost btn-sm" onClick={cancelOrder} disabled={cancelling}>
                {cancelling ? 'Cancelling…' : 'Cancel order'}
              </button>
            )}
          </section>

          <section className="card">
            <h2>Items</h2>
            <ul className="order-items">
              {order.items.map((item, index) => (
                <li key={index}>
                  <ProductImage src={item.image} alt={item.name} className="summary-thumb" />
                  <div className="order-item-info">
                    <Link to={`/product/${item.product}`} className="cart-item-name">
                      {item.name}
                    </Link>
                    <span className="muted">
                      {money(item.price)} × {item.quantity}
                    </span>
                  </div>
                  <strong>{money(item.price * item.quantity)}</strong>
                </li>
              ))}
            </ul>
            <div className="summary-rows">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{money(order.subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>{order.shipping === 0 ? 'Free' : money(order.shipping)}</span>
              </div>
              <div className="summary-row">
                <span>Tax</span>
                <span>{money(order.tax)}</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span>{money(order.total)}</span>
              </div>
            </div>
          </section>
        </div>

        <aside className="stack">
          <section className="card">
            <h2>Shipping address</h2>
            <address className="address">
              {order.shippingAddress.fullName}
              <br />
              {order.shippingAddress.address}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.country}
            </address>
          </section>
          <section className="card">
            <h2>Payment</h2>
            <p className="muted">
              Method: <strong>{order.paymentMethod}</strong>
              <br />
              Demo store – no real payment was processed.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
