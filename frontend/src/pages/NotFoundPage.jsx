import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="auth-page">
      <div className="auth-panel center">
        <p className="eyebrow">404</p>
        <h1>Page not found</h1>
        <p className="muted">The page you requested is not available.</p>
        <Link className="primary-button full" to="/">
          Back to home
        </Link>
      </div>
    </section>
  );
}
