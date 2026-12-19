import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';

const products = [
  {
    name: 'Aurora Wireless Headphones',
    description:
      'Over-ear noise-cancelling headphones with 40 hours of battery life and a warm, detailed sound signature.',
    price: 129.99,
    category: 'Audio',
    image: '/images/headphones.svg',
    stock: 24,
    featured: true
  },
  {
    name: 'Pulse Smartwatch Series 5',
    description:
      'Fitness tracking, sleep insights and a bright always-on display in a lightweight aluminium case.',
    price: 199,
    category: 'Wearables',
    image: '/images/watch.svg',
    stock: 18,
    featured: true
  },
  {
    name: 'Trailrunner Sneakers',
    description:
      'Breathable everyday sneakers with a grippy outsole, built for long walks and longer weekends.',
    price: 89.5,
    category: 'Footwear',
    image: '/images/shoes.svg',
    stock: 30,
    featured: false
  },
  {
    name: 'Nomad Laptop Backpack',
    description:
      'A 24L water-resistant backpack with a padded 16-inch laptop sleeve and a hidden security pocket.',
    price: 74,
    category: 'Accessories',
    image: '/images/backpack.svg',
    stock: 22,
    featured: false
  },
  {
    name: 'Lumen Mirrorless Camera',
    description:
      'A compact 24MP mirrorless camera with 4K video, in-body stabilisation and a bright kit lens.',
    price: 549,
    category: 'Photography',
    image: '/images/camera.svg',
    stock: 8,
    featured: true
  },
  {
    name: 'Keyforge Mechanical Keyboard',
    description:
      'Hot-swappable 75% keyboard with tactile switches, PBT keycaps and USB-C / Bluetooth connectivity.',
    price: 119,
    category: 'Electronics',
    image: '/images/keyboard.svg',
    stock: 15,
    featured: false
  },
  {
    name: 'Brewline Coffee Maker',
    description:
      'A 1.2L drip coffee maker with a programmable timer, keep-warm plate and reusable filter.',
    price: 64.99,
    category: 'Home & Kitchen',
    image: '/images/coffee.svg',
    stock: 12,
    featured: false
  },
  {
    name: 'Halo Desk Lamp',
    description:
      'An adjustable LED desk lamp with three colour temperatures, touch dimming and a USB charging port.',
    price: 39.99,
    category: 'Home & Kitchen',
    image: '/images/lamp.svg',
    stock: 40,
    featured: false
  },
  {
    name: 'Ergo Comfort Chair',
    description:
      'A breathable mesh office chair with lumbar support, 4D armrests and a quiet reclining mechanism.',
    price: 249,
    category: 'Furniture',
    image: '/images/chair.svg',
    stock: 10,
    featured: true
  },
  {
    name: 'Hydra Steel Bottle',
    description:
      'Double-wall insulated 750ml bottle that keeps drinks cold for 24 hours or hot for 12.',
    price: 24.99,
    category: 'Outdoor',
    image: '/images/bottle.svg',
    stock: 60,
    featured: false
  },
  {
    name: 'BoomBox Mini Speaker',
    description:
      'A pocket-sized Bluetooth speaker with surprisingly big sound, IP67 waterproofing and 12h playtime.',
    price: 59.99,
    category: 'Audio',
    image: '/images/speaker.svg',
    stock: 25,
    featured: false
  },
  {
    name: 'Vista 27" Monitor',
    description:
      'A 27-inch QHD IPS monitor with 99% sRGB coverage, a slim bezel and a height-adjustable stand.',
    price: 279,
    category: 'Electronics',
    image: '/images/monitor.svg',
    stock: 9,
    featured: false
  }
];

async function seed() {
  try {
    await connectDB();
    console.log('Clearing existing data...');
    await Promise.all([User.deleteMany({}), Product.deleteMany({}), Order.deleteMany({})]);

    const admin = await User.create({
      name: 'Ava Admin',
      email: 'admin@thundercart.dev',
      password: 'admin123',
      role: 'admin'
    });
    const customer = await User.create({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'password123',
      role: 'user'
    });

    const savedProducts = await Product.insertMany(products);
    console.log(`Inserted ${savedProducts.length} products`);

    const byName = (name) => savedProducts.find((p) => p.name === name);
    const headphones = byName('Aurora Wireless Headphones');
    const camera = byName('Lumen Mirrorless Camera');
    const lamp = byName('Halo Desk Lamp');

    const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

    await Order.create({
      user: customer._id,
      items: [
        { product: headphones._id, name: headphones.name, price: headphones.price, image: headphones.image, quantity: 1 },
        { product: lamp._id, name: lamp.name, price: lamp.price, image: lamp.image, quantity: 2 }
      ],
      shippingAddress: {
        fullName: 'Jane Doe',
        address: '221B Baker Street',
        city: 'London',
        postalCode: 'NW1 6XE',
        country: 'United Kingdom'
      },
      paymentMethod: 'card',
      subtotal: 209.97,
      shipping: 0,
      tax: 14.7,
      total: 224.67,
      status: 'delivered',
      statusHistory: [
        { status: 'pending', at: daysAgo(12), note: 'Order placed' },
        { status: 'processing', at: daysAgo(11), note: 'Payment confirmed' },
        { status: 'shipped', at: daysAgo(10), note: 'Packed and handed to carrier' },
        { status: 'delivered', at: daysAgo(8), note: 'Delivered to recipient' }
      ],
      createdAt: daysAgo(12)
    });

    await Order.create({
      user: customer._id,
      items: [
        { product: camera._id, name: camera.name, price: camera.price, image: camera.image, quantity: 1 }
      ],
      shippingAddress: {
        fullName: 'Jane Doe',
        address: '221B Baker Street',
        city: 'London',
        postalCode: 'NW1 6XE',
        country: 'United Kingdom'
      },
      paymentMethod: 'paypal',
      subtotal: 549,
      shipping: 0,
      tax: 38.43,
      total: 587.43,
      status: 'processing',
      statusHistory: [
        { status: 'pending', at: daysAgo(2), note: 'Order placed' },
        { status: 'processing', at: daysAgo(1), note: 'Payment confirmed' }
      ],
      createdAt: daysAgo(2)
    });

    console.log('Seeded demo orders');
    console.log('\nDemo accounts:');
    console.log(`  Admin    -> ${admin.email} / admin123`);
    console.log(`  Customer -> ${customer.email} / password123`);
    console.log('\nSeed complete.');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
