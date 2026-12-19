import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate, money, shortOrderId } from '../utils/format.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Alert from '../components/Alert.jsx';
import ProductImage from '../components/ProductImage.jsx';

export default function Orders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api('/orders/mine', { token })
      .then((data) => active && setOrders(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="container section">
      <div className="page-head">
        <div>
          <h1>My orders</h1>
          <p className="muted">Track the status of everything you have ordered.</p>
        </div>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <div className="stack">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="skeleton-card skeleton-row" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            📦
          </span>
          <h2>No orders yet</h2>
          <p>Once you place an order it will show up here.</p>
          <Link to="/shop" className="btn btn-primary">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="stack">
          {orders.map((order) => (
            <Link to={`/orders/${order._id}`} key={order._id} className="order-card">
              <div className="order-card-head">
                <div>
                  <strong>{shortOrderId(order._id)}</strong>
                  <span className="muted"> · {formatDate(order.createdAt)}</span>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div className="order-card-body">
                <div className="order-thumbs">
                  {order.items.slice(0, 4).map((item, index) => (
                    <ProductImage key={index} src={item.image} alt={item.name} className="order-thumb" />
                  ))}
                  {order.items.length > 4 && (
                    <span className="more-badge">+{order.items.length - 4}</span>
                  )}
                </div>
                <span className="muted">
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s)
                </span>
                <strong>{money(order.total)}</strong>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
