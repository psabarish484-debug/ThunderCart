import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';

const PERKS = [
  { icon: '🚚', title: 'Fast shipping', text: 'Free delivery on orders over $100' },
  { icon: '🔒', title: 'Secure checkout', text: 'Your data stays yours' },
  { icon: '↩️', title: 'Easy returns', text: '30-day hassle-free returns' },
  { icon: '💬', title: 'Real support', text: 'We reply within one business day' }
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api('/products?limit=4&sort=newest')
      .then((data) => active && setFeatured(data.items))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">New season · New gear</span>
            <h1>Everyday tech, thoughtfully picked.</h1>
            <p>
              From audio to wearables, ThunderCart curates gear that just works. Free shipping over
              $100 and 30-day returns, always.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" to="/shop">
                Shop the catalogue
              </Link>
              <Link className="btn btn-ghost btn-lg" to="/register">
                Create an account
              </Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <span className="hero-emoji hero-emoji-1">🎧</span>
            <span className="hero-emoji hero-emoji-2">⌚</span>
            <span className="hero-emoji hero-emoji-3">📷</span>
            <span className="hero-emoji hero-emoji-4">⌨️</span>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Fresh in the store</h2>
          <Link to="/shop" className="text-link">
            View all →
          </Link>
        </div>
        {loading ? (
          <div className="product-grid">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="skeleton-card" />
            ))}
          </div>
        ) : (
          <div className="product-grid">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="container section">
        <div className="perks-grid">
          {PERKS.map((perk) => (
            <div className="perk" key={perk.title}>
              <span className="perk-icon" aria-hidden="true">
                {perk.icon}
              </span>
              <div>
                <h3>{perk.title}</h3>
                <p>{perk.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
