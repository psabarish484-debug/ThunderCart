import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const FREE_SHIPPING_THRESHOLD = 100;
const FLAT_SHIPPING = 8;
const TAX_RATE = 0.07;

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'card' } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) throw httpError(400, 'Your cart is empty');

  // Merge duplicate lines and validate ids/quantities.
  const quantities = new Map();
  for (const item of items) {
    const id = String(item.productId || item.product || '');
    const qty = Number(item.quantity);
    if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid product in cart');
    if (!Number.isInteger(qty) || qty < 1) throw httpError(400, 'Invalid quantity in cart');
    quantities.set(id, (quantities.get(id) || 0) + qty);
  }

  const required = ['fullName', 'address', 'city', 'postalCode', 'country'];
  if (!shippingAddress) throw httpError(400, 'Shipping address is required');
  for (const field of required) {
    if (!shippingAddress[field]?.trim()) throw httpError(400, `Shipping address is missing ${field}`);
  }

  const products = await Product.find({ _id: { $in: [...quantities.keys()] } });
  if (products.length !== quantities.size) throw httpError(404, 'One or more products no longer exist');

  const orderItems = products.map((product) => {
    const quantity = quantities.get(product._id.toString());
    if (product.stock < quantity) {
      throw httpError(409, `Only ${product.stock} left of "${product.name}"`);
    }
    return {
      product: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity
    };
  });

  // Reserve stock atomically; roll back if any line fails.
  const reserved = [];
  try {
    for (const item of orderItems) {
      const result = await Product.updateOne(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );
      if (result.modifiedCount === 0) throw httpError(409, `"${item.name}" just went out of stock`);
      reserved.push(item);
    }
  } catch (error) {
    await Promise.all(
      reserved.map((item) => Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }))
    );
    throw error;
  }

  const subtotal = round2(orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  const tax = round2(subtotal * TAX_RATE);
  const total = round2(subtotal + shipping + tax);

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress: {
      fullName: shippingAddress.fullName.trim(),
      address: shippingAddress.address.trim(),
      city: shippingAddress.city.trim(),
      postalCode: shippingAddress.postalCode.trim(),
      country: shippingAddress.country.trim()
    },
    paymentMethod: ['card', 'paypal', 'cash'].includes(paymentMethod) ? paymentMethod : 'card',
    subtotal,
    shipping,
    tax,
    total,
    status: 'pending',
    statusHistory: [{ status: 'pending', note: 'Order placed' }]
  });

  res.status(201).json(order);
});

export const myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw httpError(404, 'Order not found');

  const isOwner = order.user?._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') throw httpError(403, 'You cannot view this order');

  res.json(order);
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw httpError(404, 'Order not found');
  if (order.user.toString() !== req.user._id.toString()) throw httpError(403, 'You cannot cancel this order');
  if (!['pending', 'processing'].includes(order.status)) {
    throw httpError(400, `An order that is "${order.status}" can no longer be cancelled`);
  }

  order.status = 'cancelled';
  order.statusHistory.push({ status: 'cancelled', note: 'Cancelled by customer' });
  await order.save();

  // Return reserved stock to the catalogue.
  await Promise.all(
    order.items.map((item) => Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }))
  );

  res.json(order);
});
