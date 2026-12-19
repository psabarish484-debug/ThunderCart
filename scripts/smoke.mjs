const base = 'http://localhost:5000/api';

const call = async (path, { method = 'GET', body, token } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}: ${data?.message}`);
  return data;
};

// Wait for the dev API to come up.
for (let i = 0; i < 30; i++) {
  try {
    await fetch(base + '/health');
    break;
  } catch {
    await new Promise((r) => setTimeout(r, 500));
  }
}

const health = await call('/health');
console.log('health:', health.status);

const products = await call('/products?limit=3');
console.log('products:', products.total, 'total | first:', products.items[0].name);

const categories = await call('/products/categories');
console.log('categories:', categories.join(', '));

const admin = await call('/auth/login', {
  method: 'POST',
  body: { email: 'admin@thundercart.dev', password: 'admin123' }
});
console.log('admin login:', admin.user.name, '| role:', admin.user.role);

const customer = await call('/auth/login', {
  method: 'POST',
  body: { email: 'jane@example.com', password: 'password123' }
});
console.log('customer login:', customer.user.name);

const stats = await call('/admin/stats', { token: admin.token });
console.log('stats: revenue', stats.revenue, '| orders', stats.orders, '| products', stats.products, '| users', stats.users);

const product = products.items.find((p) => p.stock > 0);
const order = await call('/orders', {
  method: 'POST',
  token: customer.token,
  body: {
    items: [{ productId: product._id, quantity: 1 }],
    shippingAddress: {
      fullName: 'Jane Doe',
      address: '1 Test Street',
      city: 'Testville',
      postalCode: '12345',
      country: 'USA'
    },
    paymentMethod: 'card'
  }
});
console.log('order created:', order._id, '| total', order.total, '| status', order.status);

const advanced = await call(`/admin/orders/${order._id}/status`, {
  method: 'PATCH',
  token: admin.token,
  body: { status: 'processing' }
});
console.log('order advanced to:', advanced.status);

const mine = await call('/orders/mine', { token: customer.token });
console.log('customer orders:', mine.length);

const forbidden = await fetch(base + '/admin/stats', {
  headers: { Authorization: `Bearer ${customer.token}` }
});
console.log('RBAC: customer blocked from admin API:', forbidden.status === 403);

const unauth = await fetch(base + '/orders/mine');
console.log('RBAC: anonymous blocked from orders:', unauth.status === 401);

console.log('SMOKE TEST PASSED');
