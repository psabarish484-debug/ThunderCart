import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { closeDb, pool, query } from './db/index.js';
import { buildCatalogue } from './data/catalogue.js';

const products = buildCatalogue();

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
      lines: [['5G Smartphone (256GB)', 1], ['Tempered Glass Screen Protector', 2]],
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
      lines: [['Gaming Laptop (15.6-inch)', 1]],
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
      lines: [['True Wireless Earbuds (ANC)', 1], ['Wireless Ergonomic Mouse', 1]],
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
