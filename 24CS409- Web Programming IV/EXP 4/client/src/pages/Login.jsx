import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { loginUser } from '../services/authService';
import '../styles/Login.css';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleForgotPassword = () => {
    setStatus({
      type: 'error',
      message:
        'Password recovery will be available in an upcoming update. Please contact hello@sewora.in for assistance.',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (!validate()) return;

    setLoading(true);
    try {
      const res = await loginUser({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe: formData.rememberMe,
      });

      const storage = formData.rememberMe ? localStorage : sessionStorage;
      localStorage.removeItem('sewora_token');
      localStorage.removeItem('sewora_user');
      sessionStorage.removeItem('sewora_token');
      sessionStorage.removeItem('sewora_user');

      storage.setItem('sewora_token', res.token);
      storage.setItem('sewora_user', JSON.stringify(res.user));

      setStatus({
        type: 'success',
        message: res.message || 'Welcome back! Redirecting to your dashboard...',
      });

      const target =
        res.user?.role === 'tailor' ? '/tailor/dashboard' : '/customer/dashboard';
      setTimeout(() => {
        navigate(target);
      }, 600);
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err.response?.data?.message ||
          'Unable to sign in. Please check your credentials or server connection.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Navbar />

      <main className="login-main">
        <section className="login-visual">
          <img
            src="/images/login-fashion.jpg"
            alt="Tailoring atelier mannequin with silk fabric and measuring tape"
          />
          <div className="login-visual-overlay">
            <span className="login-visual-badge">
              <Sparkles size={14} />
              SEWORA Atelier
            </span>
            <h2>Every Stitch Has a Story. Let&apos;s Make Yours Perfect.</h2>
            <p>
              Sign in to manage your personalised stitching orders, measurements, and tailoring
              schedule.
            </p>
          </div>
        </section>

        <section className="login-form-panel">
          <div className="login-card animate-fade-up">
            <div className="login-header">
              <h1>Welcome Back!</h1>
              <p>Sign in to continue your SEWORA experience.</p>
            </div>

            {status.message && (
              <div
                className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'}`}
                role="alert"
              >
                {status.type === 'success' ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <AlertCircle size={18} />
                )}
                <span>{status.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address
                </label>
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                  />
                </div>
                {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input has-toggle"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <span className="field-error">{fieldErrors.password}</span>
                )}
              </div>

              <div className="login-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                  />
                  <span>Remember Me</span>
                </label>

                <button
                  type="button"
                  className="forgot-link"
                  onClick={handleForgotPassword}
                >
                  Forgot Password?
                </button>
              </div>

              <button type="submit" className="btn btn-primary login-submit" disabled={loading}>
                {loading ? 'Signing In...' : 'Login'}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="auth-switch">
              Don&apos;t have an account?
              <Link to="/register">Register</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Login;
