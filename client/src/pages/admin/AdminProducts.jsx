import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { money } from '../../utils/format.js';
import Alert from '../../components/Alert.jsx';
import ProductImage from '../../components/ProductImage.jsx';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: '',
  image: '',
  stock: '',
  featured: false
};

export default function AdminProducts() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      // The API pages at 50 per request - walk all pages so every product is manageable.
      const first = await api('/products?limit=50&page=1');
      let items = first.items;
      for (let page = 2; page <= first.pages; page++) {
        const next = await api(`/products?limit=50&page=${page}`);
        items = items.concat(next.items);
      }
      setProducts(items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const startCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
  };

  const startEdit = (product) => {
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      image: product.image,
      stock: product.stock,
      featured: product.featured
    });
    setEditingId(product._id);
    setShowForm(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { ...form, price: Number(form.price), stock: Number(form.stock) };
      if (editingId) {
        await api(`/products/${editingId}`, { method: 'PUT', token, body });
      } else {
        await api('/products', { method: 'POST', token, body });
      }
      setShowForm(false);
      setForm(EMPTY_FORM);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await api(`/products/${product._id}`, { method: 'DELETE', token });
      setProducts((prev) => prev.filter((entry) => entry._id !== product._id));
    } catch (err) {
      setError(err.message);
    }
  };

  const restock = async (product) => {
    const input = window.prompt(`How many units to add to "${product.name}"?`, '10');
    if (input === null) return;
    const amount = Number.parseInt(input, 10);
    if (!Number.isInteger(amount) || amount < 1) {
      setError('Enter a positive whole number of units');
      return;
    }
    setError('');
    try {
      const updated = await api(`/products/${product._id}/stock`, {
        method: 'POST',
        token,
        body: { amount }
      });
      setProducts((prev) => prev.map((entry) => (entry._id === product._id ? updated : entry)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Products</h1>
          <p className="muted">{products.length} products in the catalogue.</p>
        </div>
        <button className="btn btn-primary" onClick={startCreate}>
          + New product
        </button>
      </div>

      <Alert>{error}</Alert>

      {showForm && (
        <form className="card form-card" onSubmit={submit}>
          <div className="section-head">
            <h2>{editingId ? 'Edit product' : 'New product'}</h2>
            <button type="button" className="icon-btn" onClick={() => setShowForm(false)} aria-label="Close form">
              ✕
            </button>
          </div>
          <div className="form-grid">
            <label className="field span-2">
              <span>Name</span>
              <input value={form.name} onChange={update('name')} required />
            </label>
            <label className="field span-2">
              <span>Description</span>
              <textarea rows={3} value={form.description} onChange={update('description')} required />
            </label>
            <label className="field">
              <span>Price (USD)</span>
              <input type="number" min="0" step="0.01" value={form.price} onChange={update('price')} required />
            </label>
            <label className="field">
              <span>Stock</span>
              <input type="number" min="0" step="1" value={form.stock} onChange={update('stock')} required />
            </label>
            <label className="field">
              <span>Category</span>
              <input value={form.category} onChange={update('category')} required />
            </label>
            <label className="field">
              <span>Image URL</span>
              <input value={form.image} onChange={update('image')} placeholder="/images/headphones.svg or https://…" />
            </label>
            <label className="checkbox-field span-2">
              <input type="checkbox" checked={form.featured} onChange={update('featured')} />
              <span>Featured product</span>
            </label>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" disabled={busy}>
              {busy ? 'Saving…' : editingId ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="skeleton-card skeleton-row" />
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th className="align-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td>
                    <div className="table-product">
                      <ProductImage src={product.image} alt={product.name} className="table-thumb" />
                      <div>
                        <strong>{product.name}</strong>
                        {product.featured && <span className="pill status-processing">Featured</span>}
                      </div>
                    </div>
                  </td>
                  <td>{product.category}</td>
                  <td>{money(product.price)}</td>
                  <td>
                    <div className="stock-cell">
                      <span className={`pill ${product.stock === 0 ? 'status-cancelled' : product.stock <= 5 ? 'status-pending' : 'status-delivered'}`}>
                        {product.stock}
                      </span>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => restock(product)}
                        title={`Add stock to ${product.name}`}
                      >
                        + Stock
                      </button>
                    </div>
                  </td>
                  <td className="align-right">
                    <div className="row-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => startEdit(product)}>
                        Edit
                      </button>
                      <button className="btn btn-danger-ghost btn-sm" onClick={() => remove(product)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted">
                    No products yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
