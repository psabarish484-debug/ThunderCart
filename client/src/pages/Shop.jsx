import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import Pagination from '../components/Pagination.jsx';
import Alert from '../components/Alert.jsx';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const category = params.get('category') || 'All';
  const sort = params.get('sort') || 'newest';
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => {
      const isDefault =
        value === '' || value === null || value === undefined || value === 'All' ||
        (key === 'page' && Number(value) === 1);
      if (isDefault) next.delete(key);
      else next.set(key, String(value));
    });
    setParams(next, { replace: true });
  };

  useEffect(() => {
    api('/products/categories')
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // Debounce typing into the URL.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) update({ search: searchInput, page: 1 });
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const qs = new URLSearchParams({ sort, page: String(page), limit: '9' });
    if (search) qs.set('search', search);
    if (category !== 'All') qs.set('category', category);

    api(`/products?${qs.toString()}`)
      .then((res) => {
        if (active) {
          setData(res);
          setError('');
        }
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [search, category, sort, page]);

  return (
    <div className="container section">
      <div className="page-head">
        <div>
          <h1>Shop</h1>
          <p className="muted">
            {data.total} products
            {category !== 'All' ? ` in ${category}` : ''}
            {search ? ` matching “${search}”` : ''}
          </p>
        </div>
      </div>

      <div className="shop-toolbar">
        <input
          className="input search-input"
          type="search"
          placeholder="Search products…"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          aria-label="Search products"
        />
        <select
          className="select"
          value={category}
          onChange={(event) => update({ category: event.target.value, page: 1 })}
          aria-label="Filter by category"
        >
          <option value="All">All categories</option>
          {categories.map((entry) => (
            <option key={entry} value={entry}>
              {entry}
            </option>
          ))}
        </select>
        <select
          className="select"
          value={sort}
          onChange={(event) => update({ sort: event.target.value, page: 1 })}
          aria-label="Sort products"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <div className="product-grid">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton-card" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            🔍
          </span>
          <h2>Nothing found</h2>
          <p>Try a different search or category.</p>
          <button
            className="btn btn-ghost"
            onClick={() => {
              setSearchInput('');
              setParams(new URLSearchParams(), { replace: true });
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div className="product-grid">
            {data.items.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
          <Pagination page={page} pages={data.pages} onChange={(next) => update({ page: next })} />
        </>
      )}
    </div>
  );
}
