import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const STATUS_FLOW = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: []
};

export const getStats = asyncHandler(async (req, res) => {
  const [users, products, orders, revenueAgg, byStatus, recentOrders, lowStock] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$total' } } },
      { $project: { revenue: { $round: ['$revenue', 2] } } }
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
    Product.find({ stock: { $lte: 5 } }).sort({ stock: 1 }).limit(5).select('name stock')
  ]);

  res.json({
    users,
    products,
    orders,
    revenue: revenueAgg[0]?.revenue || 0,
    byStatus: Object.fromEntries(byStatus.map((entry) => [entry._id, entry.count])),
    recentOrders,
    lowStock
  });
});

export const listOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.status = status;

  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .populate('user', 'name email');
  res.json(orders);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body || {};
  const order = await Order.findById(req.params.id);
  if (!order) throw httpError(404, 'Order not found');

  const allowed = STATUS_FLOW[order.status] || [];
  if (!allowed.includes(status)) {
    throw httpError(
      400,
      `Cannot change status from "${order.status}" to "${status}". Allowed: ${allowed.join(', ') || 'none'}`
    );
  }

  order.status = status;
  order.statusHistory.push({ status, note: note || `Updated by admin` });

  // Cancelling an order releases its reserved stock.
  if (status === 'cancelled') {
    await Promise.all(
      order.items.map((item) => Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }))
    );
  }

  await order.save();
  res.json(order);
});

export const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users);
});
