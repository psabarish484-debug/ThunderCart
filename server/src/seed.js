import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { closeDb, pool, query } from './db/index.js';

const products = [
  {
    name: 'Aurora Wireless Headphones',
    description: 'Over-ear noise-cancelling headphones with 40 hours of battery life and a warm, detailed sound signature.',
    price: 129.99,
    category: 'Audio',
    image: '/images/products/headphones.jpg',
    stock: 24,
    featured: true
  },
  {
    name: 'Pulse Smartwatch Series 5',
    description: 'Fitness tracking, sleep insights and a bright always-on display in a lightweight aluminium case.',
    price: 199,
    category: 'Wearables',
    image: '/images/products/watch.jpg',
    stock: 18,
    featured: true
  },
  {
    name: 'Trailrunner Sneakers',
    description: 'Breathable everyday sneakers with a grippy outsole, built for long walks and longer weekends.',
    price: 89.5,
    category: 'Footwear',
    image: '/images/products/shoes.jpg',
    stock: 30,
    featured: false
  },
  {
    name: 'Nomad Laptop Backpack',
    description: 'A 24L water-resistant backpack with a padded 16-inch laptop sleeve and a hidden security pocket.',
    price: 74,
    category: 'Accessories',
    image: '/images/backpack.svg',
    stock: 22,
    featured: false
  },
  {
    name: 'Lumen Mirrorless Camera',
    description: 'A compact 24MP mirrorless camera with 4K video, in-body stabilisation and a bright kit lens.',
    price: 549,
    category: 'Photography',
    image: '/images/camera.svg',
    stock: 8,
    featured: true
  },
  {
    name: 'Keyforge Mechanical Keyboard',
    description: 'Hot-swappable 75% keyboard with tactile switches, PBT keycaps and USB-C / Bluetooth connectivity.',
    price: 119,
    category: 'Electronics',
    image: '/images/products/keyboard.jpg',
    stock: 15,
    featured: false
  },
  {
    name: 'Brewline Coffee Maker',
    description: 'A 1.2L drip coffee maker with a programmable timer, keep-warm plate and reusable filter.',
    price: 64.99,
    category: 'Home & Kitchen',
    image: '/images/coffee.svg',
    stock: 12,
    featured: false
  },
  {
    name: 'Halo Desk Lamp',
    description: 'An adjustable LED desk lamp with three colour temperatures, touch dimming and a USB charging port.',
    price: 39.99,
    category: 'Home & Kitchen',
    image: '/images/lamp.svg',
    stock: 40,
    featured: false
  },
  {
    name: 'Ergo Comfort Chair',
    description: 'A breathable mesh office chair with lumbar support, 4D armrests and a quiet reclining mechanism.',
    price: 249,
    category: 'Furniture',
    image: '/images/chair.svg',
    stock: 10,
    featured: true
  },
  {
    name: 'Hydra Steel Bottle',
    description: 'Double-wall insulated 750ml bottle that keeps drinks cold for 24 hours or hot for 12.',
    price: 24.99,
    category: 'Outdoor',
    image: '/images/bottle.svg',
    stock: 60,
    featured: false
  },
  {
    name: 'BoomBox Mini Speaker',
    description: 'A pocket-sized Bluetooth speaker with surprisingly big sound, IP67 waterproofing and 12h playtime.',
    price: 59.99,
    category: 'Audio',
    image: '/images/speaker.svg',
    stock: 25,
    featured: false
  },
  {
    name: 'Vista 27" Monitor',
    description: 'A 27-inch QHD IPS monitor with 99% sRGB coverage, a slim bezel and a height-adjustable stand.',
    price: 279,
    category: 'Electronics',
    image: '/images/monitor.svg',
    stock: 9,
    featured: false
  },
  {
    name: 'Studio One USB Microphone',
    description: 'A cardioid condenser microphone with a built-in shock mount and zero-latency headphone monitoring.',
    price: 99,
    category: 'Audio',
    image: '/images/microphone.svg',
    stock: 20,
    featured: true
  },
  {
    name: 'Wave Wireless Earbuds',
    description: 'Compact earbuds with active noise cancellation, wireless charging and 28 hours with the case.',
    price: 79.99,
    category: 'Audio',
    image: '/images/earbuds.svg',
    stock: 35,
    featured: false
  },
  {
    name: 'Orbit Wireless Mouse',
    description: 'An ergonomic 8K DPI mouse with silent clicks, multi-device pairing and 70 days per charge.',
    price: 49.99,
    category: 'Electronics',
    image: '/images/mouse.svg',
    stock: 28,
    featured: false
  },
  {
    name: 'Flux 20K Power Bank',
    description: 'A 20,000mAh power bank with 65W USB-C output that charges a laptop and two phones at once.',
    price: 45.99,
    category: 'Electronics',
    image: '/images/powerbank.svg',
    stock: 45,
    featured: false
  },
  {
    name: 'Focus 4K Webcam',
    description: 'A 4K webcam with autofocus, HDR and dual noise-cancelling microphones for crisp calls.',
    price: 109,
    category: 'Electronics',
    image: '/images/webcam.svg',
    stock: 14,
    featured: false
  },
  {
    name: 'Drift Gaming Controller',
    description: 'A low-latency wireless controller with hall-effect sticks and a 40-hour battery.',
    price: 64.99,
    category: 'Electronics',
    image: '/images/controller.svg',
    stock: 26,
    featured: false
  },
  {
    name: 'Ridge Slim Wallet',
    description: 'A minimal aluminium wallet that holds up to 12 cards and blocks RFID skimming.',
    price: 39.99,
    category: 'Accessories',
    image: '/images/wallet.svg',
    stock: 50,
    featured: false
  },
  {
    name: 'Nova Laptop Stand',
    description: 'An adjustable aluminium stand that raises your laptop to eye level and improves airflow.',
    price: 29.99,
    category: 'Accessories',
    image: '/images/stand.svg',
    stock: 55,
    featured: false
  },
  {
    name: 'Zen Yoga Mat',
    description: 'A non-slip 6mm mat made from natural rubber, with alignment lines and a carry strap.',
    price: 34.99,
    category: 'Fitness',
    image: '/images/mat.svg',
    stock: 32,
    featured: false
  },
  {
    name: 'Gooseneck Electric Kettle',
    description: 'A 0.9L kettle with precise temperature control and a 60-minute keep-warm mode - perfect for pour-over.',
    price: 54.99,
    category: 'Home & Kitchen',
    image: '/images/kettle.svg',
    stock: 18,
    featured: false
  },
  {
    name: 'Cloud Weighted Blanket',
    description: 'A breathable 7kg cotton blanket that helps you wind down after a long day.',
    price: 89.99,
    category: 'Home & Kitchen',
    image: '/images/blanket.svg',
    stock: 16,
    featured: false
  },
  {
    name: 'Summit Trekking Poles',
    description: 'Lightweight carbon poles with quick-lock adjustment and shock-absorbing tips.',
    price: 44.99,
    category: 'Outdoor',
    image: '/images/poles.svg',
    stock: 21,
    featured: false
  }
];

const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

async function seed() {
  const adminName = process.env.SEED_ADMIN_NAME || 'Ava Admin';
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@thundercart.dev';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'admin123';
  const customerName = process.env.SEED_CUSTOMER_NAME || 'Jane Doe';
  const customerEmail = process.env.SEED_CUSTOMER_EMAIL || 'jane@example.com';
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'password123';

  try {
    console.log('Clearing existing data...');
    await pool.query(
      'TRUNCATE order_status_history, order_items, orders, products, users RESTART IDENTITY CASCADE'
    );

    const adminHash = await bcrypt.hash(adminPassword, 10);
    const customerHash = await bcrypt.hash(customerPassword, 10);
    const admin = (
      await query(
        'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
        [adminName, adminEmail.toLowerCase(), adminHash, 'admin']
      )
    ).rows[0];
    const customer = (
      await query(
        'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
        [customerName, customerEmail.toLowerCase(), customerHash, 'user']
      )
    ).rows[0];

    const saved = new Map();
    for (const product of products) {
      const { rows } = await query(
        `INSERT INTO products (name, description, price, category, image, stock, featured)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, name, price, image`,
        [product.name, product.description, product.price, product.category, product.image, product.stock, product.featured]
      );
      saved.set(product.name, rows[0]);
    }
    console.log(`Inserted ${products.length} products`);

    const byName = (name) => saved.get(name);

    const createOrder = async ({ userId, lines, address, paymentMethod, status, history, createdAt }) => {
      const items = lines.map(([name, quantity]) => {
        const product = byName(name);
        return {
          product_id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity
        };
      });
      const subtotal = round2(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
      const shipping = subtotal >= 100 ? 0 : 8;
      const tax = round2(subtotal * 0.07);
      const total = round2(subtotal + shipping + tax);

      const { rows } = await query(
        `INSERT INTO orders (user_id, full_name, address, city, postal_code, country, payment_method,
           subtotal, shipping, tax, total, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $13) RETURNING id`,
        [
          userId,
          address.fullName,
          address.address,
          address.city,
          address.postalCode,
          address.country,
          paymentMethod,
          subtotal,
          shipping,
          tax,
          total,
          status,
          createdAt
        ]
      );
      const orderId = rows[0].id;

      for (const item of items) {
        await query(
          'INSERT INTO order_items (order_id, product_id, name, price, image, quantity) VALUES ($1, $2, $3, $4, $5, $6)',
          [orderId, item.product_id, item.name, item.price, item.image, item.quantity]
        );
      }
      for (const entry of history) {
        await query(
          'INSERT INTO order_status_history (order_id, status, note, created_at) VALUES ($1, $2, $3, $4)',
          [orderId, entry.status, entry.note, entry.at]
        );
      }
    };

    const address = {
      fullName: customerName,
      address: '221B Baker Street',
      city: 'London',
      postalCode: 'NW1 6XE',
      country: 'United Kingdom'
    };

    await createOrder({
      userId: customer.id,
      lines: [['Aurora Wireless Headphones', 1], ['Halo Desk Lamp', 2]],
      address,
      paymentMethod: 'card',
      status: 'delivered',
      createdAt: daysAgo(12),
      history: [
        { status: 'pending', note: 'Order placed', at: daysAgo(12) },
        { status: 'processing', note: 'Payment confirmed', at: daysAgo(11) },
        { status: 'shipped', note: 'Packed and handed to carrier', at: daysAgo(10) },
        { status: 'delivered', note: 'Delivered to recipient', at: daysAgo(8) }
      ]
    });

    await createOrder({
      userId: customer.id,
      lines: [['Lumen Mirrorless Camera', 1]],
      address,
      paymentMethod: 'paypal',
      status: 'processing',
      createdAt: daysAgo(2),
      history: [
        { status: 'pending', note: 'Order placed', at: daysAgo(2) },
        { status: 'processing', note: 'Payment confirmed', at: daysAgo(1) }
      ]
    });

    await createOrder({
      userId: customer.id,
      lines: [['Wave Wireless Earbuds', 1], ['Orbit Wireless Mouse', 1]],
      address,
      paymentMethod: 'card',
      status: 'pending',
      createdAt: daysAgo(0),
      history: [{ status: 'pending', note: 'Order placed', at: daysAgo(0) }]
    });

    console.log('Seeded demo orders');
    console.log('\nDemo accounts:');
    console.log(`  Admin    -> ${adminEmail} / ${adminPassword}`);
    console.log(`  Customer -> ${customerEmail} / ${customerPassword}`);
    console.log('\nSeed complete.');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await closeDb();
  }
}

seed();
