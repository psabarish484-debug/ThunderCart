import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatDate, money, shortOrderId } from '../../utils/format.js';
import { statusLabel } from '../../utils/orderStatus.js';
import Alert from '../../components/Alert.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api('/admin/stats', { token })
      .then((data) => active && setStats(data))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [token]);

  if (!stats) {
    return (
      <div>
        <h1>Dashboard</h1>
        <Alert>{error}</Alert>
        {!error && <div className="skeleton-card skeleton-row" />}
      </div>
    );
  }

  const cards = [
    { label: 'Revenue', value: money(stats.revenue), icon: '💰' },
    { label: 'Orders', value: stats.orders, icon: '🧾' },
    { label: 'Products', value: stats.products, icon: '📦' },
    { label: 'Customers', value: stats.users, icon: '👥' }
  ];

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">A quick pulse of your store.</p>
        </div>
      </div>

      <div className="stat-grid">
        {cards.map((card) => (
          <div className="stat-card" key={card.label}>
            <span className="stat-icon" aria-hidden="true">
              {card.icon}
            </span>
            <span className="stat-value">{card.value}</span>
            <span className="stat-label">{card.label}</span>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="section-head">
            <h2>Recent orders</h2>
            <Link to="/admin/orders" className="text-link">
              Manage →
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="muted">No orders yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        <Link to={`/orders/${order._id}`} className="text-link">
                          {shortOrderId(order._id)}
                        </Link>
                      </td>
                      <td>{order.user?.name || '—'}</td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td>{money(order.total)}</td>
                      <td>
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="stack">
          <section className="card">
            <h2>Orders by status</h2>
            <div className="pill-list">
              {Object.entries(stats.byStatus).map(([status, count]) => (
                <span key={status} className={`pill status-${status}`}>
                  {statusLabel(status)} · {count}
                </span>
              ))}
              {Object.keys(stats.byStatus).length === 0 && <p className="muted">No orders yet.</p>}
            </div>
          </section>

          <section className="card">
            <h2>Low stock</h2>
            {stats.lowStock.length === 0 ? (
              <p className="muted">Everything is well stocked.</p>
            ) : (
              <ul className="low-stock-list">
                {stats.lowStock.map((product) => (
                  <li key={product._id}>
                    <span>{product.name}</span>
                    <span className={`pill ${product.stock === 0 ? 'status-cancelled' : 'status-pending'}`}>
                      {product.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
