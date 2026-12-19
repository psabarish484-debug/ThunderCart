import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="container section admin-layout">
      <aside className="admin-sidebar">
        <h2 className="admin-title">Admin</h2>
        <nav className="admin-nav">
          <NavLink end to="/admin">
            📊 Dashboard
          </NavLink>
          <NavLink to="/admin/products">📦 Products</NavLink>
          <NavLink to="/admin/orders">🧾 Orders</NavLink>
        </nav>
      </aside>
      <section className="admin-content">
        <Outlet />
      </section>
    </div>
  );
}
