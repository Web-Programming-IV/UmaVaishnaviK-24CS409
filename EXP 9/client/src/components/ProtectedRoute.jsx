import { Link, Navigate } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import '../styles/Dashboard.css';

const ProtectedRoute = ({ allowedRoles, children }) => {
  const token =
    localStorage.getItem('sewora_token') || sessionStorage.getItem('sewora_token');
  const userRaw =
    localStorage.getItem('sewora_user') || sessionStorage.getItem('sewora_user');
  const user = userRaw ? JSON.parse(userRaw) : null;

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const homeDashboard =
      user.role === 'tailor' ? '/tailor/dashboard' : '/customer/dashboard';
    return (
      <div className="sewora-page">
        <Navbar />
        <main className="sewora-main">
          <div className="container">
            <div className="panel-card" style={{ maxWidth: '560px', margin: '40px auto' }}>
              <span className="eyebrow-pill">403 • Unauthorized Access</span>
              <h1 style={{ marginTop: '12px', color: 'var(--deep-purple)' }}>
                Access Restricted
              </h1>
              <p style={{ margin: '12px 0 22px', color: 'var(--text-muted)' }}>
                You are signed in as a <strong>{user.role}</strong>. This page is restricted to{' '}
                <strong>{allowedRoles.join(' / ')}</strong> accounts.
              </p>
              <Link to={homeDashboard} className="btn btn-primary btn-sm">
                Go to My Dashboard
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
