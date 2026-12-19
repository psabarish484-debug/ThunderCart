import ThunderLogo from './ThunderLogo.jsx';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <p className="footer-brand">
            <ThunderLogo size={20} /> ThunderCart
          </p>
          <p className="footer-copy">
            A demo storefront built with React, Express and MongoDB.
          </p>
        </div>
        <div className="footer-meta">
          <span>Free shipping over $100</span>
          <span>·</span>
          <span>30-day returns</span>
        </div>
      </div>
    </footer>
  );
}
