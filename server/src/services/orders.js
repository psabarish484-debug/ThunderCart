import { query } from '../db/index.js';

export const STATUS_FLOW = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: []
};

export const ORDER_SELECT = `SELECT o.id AS _id, o.user_id, u.name AS user_name, u.email AS user_email,
  o.full_name, o.address, o.city, o.postal_code, o.country, o.payment_method,
  o.subtotal, o.shipping, o.tax, o.total, o.status, o.created_at, o.updated_at
  FROM orders o JOIN users u ON u.id = o.user_id`;

export const mapOrder = (row) => ({
  _id: row._id,
  user: { _id: row.user_id, name: row.user_name, email: row.user_email },
  items: [],
  shippingAddress: {
    fullName: row.full_name,
    address: row.address,
    city: row.city,
    postalCode: row.postal_code,
    country: row.country
  },
  paymentMethod: row.payment_method,
  subtotal: row.subtotal,
  shipping: row.shipping,
  tax: row.tax,
  total: row.total,
  status: row.status,
  statusHistory: [],
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

// Load items and status history for a set of mapped orders in two queries.
export async function attachDetails(orders) {
  if (orders.length === 0) return orders;
  const ids = orders.map((order) => order._id);

  const [itemsRes, historyRes] = await Promise.all([
    query(
      'SELECT order_id, product_id, name, price, image, quantity FROM order_items WHERE order_id = ANY($1::int[]) ORDER BY id',
      [ids]
    ),
    query(
      'SELECT order_id, status, note, created_at FROM order_status_history WHERE order_id = ANY($1::int[]) ORDER BY id',
      [ids]
    )
  ]);

  const itemsByOrder = new Map();
  for (const item of itemsRes.rows) {
    if (!itemsByOrder.has(item.order_id)) itemsByOrder.set(item.order_id, []);
    itemsByOrder.get(item.order_id).push({
      product: item.product_id,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: item.quantity
    });
  }

  const historyByOrder = new Map();
  for (const entry of historyRes.rows) {
    if (!historyByOrder.has(entry.order_id)) historyByOrder.set(entry.order_id, []);
    historyByOrder.get(entry.order_id).push({
      status: entry.status,
      at: entry.created_at,
      note: entry.note
    });
  }

  return orders.map((order) => ({
    ...order,
    items: itemsByOrder.get(order._id) || [],
    statusHistory: historyByOrder.get(order._id) || []
  }));
}

// Return stock to the catalogue (used when an order is cancelled).
export async function releaseStock(client, orderId) {
  const items = await client.query('SELECT product_id, quantity FROM order_items WHERE order_id = $1', [orderId]);
  for (const item of items.rows) {
    if (item.product_id) {
      await client.query('UPDATE products SET stock = stock + $1, updated_at = now() WHERE id = $2', [
        item.quantity,
        item.product_id
      ]);
    }
  }
}
