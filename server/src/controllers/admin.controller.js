import { query, withTransaction } from '../db/index.js';
import { attachDetails, mapOrder, ORDER_SELECT, releaseStock, STATUS_FLOW } from '../services/orders.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

export const getStats = asyncHandler(async (req, res) => {
  const [users, products, orders, revenue, byStatus, recent, lowStock] = await Promise.all([
    query('SELECT COUNT(*)::int AS n FROM users'),
    query('SELECT COUNT(*)::int AS n FROM products'),
    query('SELECT COUNT(*)::int AS n FROM orders'),
    query("SELECT COALESCE(SUM(total), 0)::float8 AS revenue FROM orders WHERE status <> 'cancelled'"),
    query('SELECT status, COUNT(*)::int AS count FROM orders GROUP BY status'),
    query(`${ORDER_SELECT} ORDER BY o.created_at DESC LIMIT 5`),
    query('SELECT id AS _id, name, stock FROM products WHERE stock <= 5 ORDER BY stock ASC, name ASC LIMIT 5')
  ]);

  res.json({
    users: users.rows[0].n,
    products: products.rows[0].n,
    orders: orders.rows[0].n,
    revenue: revenue.rows[0].revenue,
    byStatus: Object.fromEntries(byStatus.rows.map((row) => [row.status, row.count])),
    recentOrders: await attachDetails(recent.rows.map(mapOrder)),
    lowStock: lowStock.rows
  });
});

export const listOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const params = [];
  let whereSql = '';
  if (status && status !== 'all') {
    params.push(status);
    whereSql = 'WHERE o.status = $1';
  }
  const { rows } = await query(`${ORDER_SELECT} ${whereSql} ORDER BY o.created_at DESC`, params);
  res.json(await attachDetails(rows.map(mapOrder)));
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw httpError(404, 'Order not found');
  const { status, note = '' } = req.body || {};

  const updatedRow = await withTransaction(async (client) => {
    const { rows } = await client.query('SELECT id, status FROM orders WHERE id = $1 FOR UPDATE', [id]);
    const order = rows[0];
    if (!order) throw httpError(404, 'Order not found');

    const allowed = STATUS_FLOW[order.status] || [];
    if (!allowed.includes(status)) {
      throw httpError(
        400,
        `Cannot change status from "${order.status}" to "${status}". Allowed: ${allowed.join(', ') || 'none'}`
      );
    }

    await client.query('UPDATE orders SET status = $1, updated_at = now() WHERE id = $2', [status, id]);
    await client.query(
      'INSERT INTO order_status_history (order_id, status, note) VALUES ($1, $2, $3)',
      [id, status, note || 'Updated by admin']
    );

    // Cancelling an order releases its reserved stock.
    if (status === 'cancelled') await releaseStock(client, id);

    const { rows: refreshed } = await client.query(`${ORDER_SELECT} WHERE o.id = $1`, [id]);
    return refreshed[0];
  });

  const [order] = await attachDetails([mapOrder(updatedRow)]);
  res.json(order);
});

export const listUsers = asyncHandler(async (req, res) => {
  const { rows } = await query(
    'SELECT id AS _id, name, email, role, created_at AS "createdAt" FROM users ORDER BY created_at DESC'
  );
  res.json(rows);
});
