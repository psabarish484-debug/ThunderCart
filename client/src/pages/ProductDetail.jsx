import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../utils/format.js';
import ProductImage from '../components/ProductImage.jsx';
import Alert from '../components/Alert.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api(`/products/${id}`)
      .then((data) => active && setProduct(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton-detail" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container section">
        <Alert>{error || 'Product not found'}</Alert>
        <Link to="/shop" className="btn btn-ghost">
          ← Back to shop
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="container section product-detail">
      <Link to="/shop" className="text-link">
        ← Back to shop
      </Link>

      <div className="product-detail-grid">
        <div className="product-detail-media">
          <ProductImage src={product.image} alt={product.name} />
        </div>

        <div className="product-detail-info">
          <span className="product-category">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="product-price">{money(product.price)}</p>
          <p className="product-description">{product.description}</p>

          <p className={`stock-line ${outOfStock ? 'out' : ''}`}>
            {outOfStock ? 'Out of stock' : `✓ ${product.stock} in stock`}
          </p>

          <div className="buy-row">
            <div className="qty-picker">
              <button
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))}
                disabled={quantity >= product.stock}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button className="btn btn-primary btn-lg" onClick={handleAdd} disabled={outOfStock}>
              {added ? 'Added to cart ✓' : 'Add to cart'}
            </button>
            <button
              className="btn btn-ghost btn-lg"
              disabled={outOfStock}
              onClick={() => {
                addItem(product, quantity);
                navigate('/cart');
              }}
            >
              Buy now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
