import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatDate, money, shortOrderId } from '../../utils/format.js';
import { ORDER_STATUSES, STATUS_FLOW, statusLabel } from '../../utils/orderStatus.js';
import Alert from '../../components/Alert.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

export default function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api(`/admin/orders?status=${status}`, { token })
      .then((data) => active && setOrders(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [status, token]);

  const advance = async (order, nextStatus) => {
    if (!nextStatus) return;
    setError('');
    try {
      const updated = await api(`/admin/orders/${order._id}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus }
      });
      setOrders((prev) =>
        prev.map((entry) => (entry._id === order._id ? { ...entry, ...updated } : entry))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Orders</h1>
          <p className="muted">Move orders through the fulfilment pipeline.</p>
        </div>
      </div>

      <Alert>{error}</Alert>

      <div className="filter-pills">
        {['all', ...ORDER_STATUSES].map((entry) => (
          <button
            key={entry}
            className={`pill pill-button ${status === entry ? 'active' : ''}`}
            onClick={() => setStatus(entry)}
          >
            {entry === 'all' ? 'All' : statusLabel(entry)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="skeleton-card skeleton-row" />
      ) : orders.length === 0 ? (
        <div className="card muted">No orders with this status.</div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const allowed = STATUS_FLOW[order.status] || [];
                return (
                  <tr key={order._id}>
                    <td>
                      <Link to={`/orders/${order._id}`} className="text-link">
                        {shortOrderId(order._id)}
                      </Link>
                    </td>
                    <td>
                      <div>{order.user?.name || '—'}</div>
                      <div className="muted small">{order.user?.email}</div>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                    <td>{money(order.total)}</td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                    <td>
                      <select
                        className="select select-sm"
                        value=""
                        onChange={(event) => advance(order, event.target.value)}
                        disabled={allowed.length === 0}
                        aria-label={`Update status for order ${shortOrderId(order._id)}`}
                      >
                        <option value="">{allowed.length ? 'Update…' : 'No actions'}</option>
                        {allowed.map((entry) => (
                          <option key={entry} value={entry}>
                            Mark {statusLabel(entry)}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
