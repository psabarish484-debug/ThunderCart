import { query, withTransaction } from '../db/index.js';
import { attachDetails, mapOrder, ORDER_SELECT, releaseStock } from '../services/orders.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const FREE_SHIPPING_THRESHOLD = 100;
const FLAT_SHIPPING = 8;
const TAX_RATE = 0.07;

const parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'card' } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) throw httpError(400, 'Your cart is empty');

  // Merge duplicate lines and validate ids/quantities.
  const quantities = new Map();
  for (const item of items) {
    const id = Number(item.productId || item.product);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(id) || id < 1) throw httpError(400, 'Invalid product in cart');
    if (!Number.isInteger(quantity) || quantity < 1) throw httpError(400, 'Invalid quantity in cart');
    quantities.set(id, (quantities.get(id) || 0) + quantity);
  }

  const required = ['fullName', 'address', 'city', 'postalCode', 'country'];
  if (!shippingAddress) throw httpError(400, 'Shipping address is required');
  for (const field of required) {
    if (!shippingAddress[field]?.trim()) throw httpError(400, `Shipping address is missing ${field}`);
  }

  const orderRow = await withTransaction(async (client) => {
    const ids = [...quantities.keys()];
    const products = await client.query(
      'SELECT id, name, price, image, stock FROM products WHERE id = ANY($1::int[])',
      [ids]
    );
    if (products.rowCount !== ids.length) throw httpError(404, 'One or more products no longer exist');

    const orderItems = [];
    for (const product of products.rows) {
      const quantity = quantities.get(product.id);
      if (product.stock < quantity) {
        throw httpError(409, `Only ${product.stock} left of "${product.name}"`);
      }
      const reserved = await client.query(
        'UPDATE products SET stock = stock - $1, updated_at = now() WHERE id = $2 AND stock >= $1 RETURNING stock',
        [quantity, product.id]
      );
      if (reserved.rowCount === 0) throw httpError(409, `"${product.name}" just went out of stock`);
      orderItems.push({
        product: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity
      });
    }

    const subtotal = round2(orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0));
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
    const tax = round2(subtotal * TAX_RATE);
    const total = round2(subtotal + shipping + tax);
    const method = ['card', 'paypal', 'cash'].includes(paymentMethod) ? paymentMethod : 'card';

    const inserted = await client.query(
      `INSERT INTO orders (user_id, full_name, address, city, postal_code, country, payment_method, subtotal, shipping, tax, total, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'pending') RETURNING id`,
      [
        req.user._id,
        shippingAddress.fullName.trim(),
        shippingAddress.address.trim(),
        shippingAddress.city.trim(),
        shippingAddress.postalCode.trim(),
        shippingAddress.country.trim(),
        method,
        subtotal,
        shipping,
        tax,
        total
      ]
    );
    const orderId = inserted.rows[0].id;

    for (const item of orderItems) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, name, price, image, quantity) VALUES ($1, $2, $3, $4, $5, $6)',
        [orderId, item.product, item.name, item.price, item.image, item.quantity]
      );
    }
    await client.query(
      'INSERT INTO order_status_history (order_id, status, note) VALUES ($1, $2, $3)',
      [orderId, 'pending', 'Order placed']
    );

    const { rows } = await client.query(`${ORDER_SELECT} WHERE o.id = $1`, [orderId]);
    return rows[0];
  });

  const [order] = await attachDetails([mapOrder(orderRow)]);
  res.status(201).json(order);
});

export const myOrders = asyncHandler(async (req, res) => {
  const { rows } = await query(`${ORDER_SELECT} WHERE o.user_id = $1 ORDER BY o.created_at DESC`, [
    req.user._id
  ]);
  res.json(await attachDetails(rows.map(mapOrder)));
});

export const getOrder = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) throw httpError(404, 'Order not found');

  const { rows } = await query(`${ORDER_SELECT} WHERE o.id = $1`, [id]);
  if (!rows[0]) throw httpError(404, 'Order not found');

  const order = mapOrder(rows[0]);
  const isOwner = order.user._id === req.user._id;
  if (!isOwner && req.user.role !== 'admin') throw httpError(403, 'You cannot view this order');

  const [hydrated] = await attachDetails([order]);
  res.json(hydrated);
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) throw httpError(404, 'Order not found');

  const updatedRow = await withTransaction(async (client) => {
    const { rows } = await client.query('SELECT id, user_id, status FROM orders WHERE id = $1 FOR UPDATE', [id]);
    const order = rows[0];
    if (!order) throw httpError(404, 'Order not found');
    if (order.user_id !== req.user._id) throw httpError(403, 'You cannot cancel this order');
    if (!['pending', 'processing'].includes(order.status)) {
      throw httpError(400, `An order that is "${order.status}" can no longer be cancelled`);
    }

    await client.query("UPDATE orders SET status = 'cancelled', updated_at = now() WHERE id = $1", [id]);
    await client.query(
      "INSERT INTO order_status_history (order_id, status, note) VALUES ($1, 'cancelled', 'Cancelled by customer')",
      [id]
    );
    await releaseStock(client, id);

    const { rows: refreshed } = await client.query(`${ORDER_SELECT} WHERE o.id = $1`, [id]);
    return refreshed[0];
  });

  const [order] = await attachDetails([mapOrder(updatedRow)]);
  res.json(order);
});
