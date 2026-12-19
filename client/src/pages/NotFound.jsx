import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container section empty-state">
      <span className="empty-icon" aria-hidden="true">
        🧭
      </span>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Back to home
      </Link>
    </div>
  );
}
