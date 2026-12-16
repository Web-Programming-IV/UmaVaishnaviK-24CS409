import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  User,
  Scissors,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  Store,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { registerUser } from '../services/authService';
import '../styles/Register.css';

const SERVICE_OPTIONS = [
  'Blouse',
  'Chudithar',
  'Salwar',
  'Custom Dress',
  'Pants',
  'Alterations',
];

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const MOBILE_REGEX = /^[0-9]{10}$/;

const initialFormState = {
  fullName: '',
  email: '',
  mobile: '',
  password: '',
  confirmPassword: '',
  address: '',
  city: '',
  pincode: '',
  shopName: '',
  tailorType: 'Home-based',
  location: '',
  yearsOfExperience: '',
  servicesOffered: [],
};

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState(
    searchParams.get('role') === 'tailor' ? 'tailor' : 'customer'
  );
  const [formData, setFormData] = useState(initialFormState);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get('role') === 'tailor') {
      setRole('tailor');
    }
  }, [searchParams]);

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setFieldErrors({});
    setStatus({ type: '', message: '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const toggleService = (service) => {
    setFormData((prev) => {
      const exists = prev.servicesOffered.includes(service);
      const updated = exists
        ? prev.servicesOffered.filter((item) => item !== service)
        : [...prev.servicesOffered, service];
      return { ...prev, servicesOffered: updated };
    });
    if (fieldErrors.servicesOffered) {
      setFieldErrors((prev) => ({ ...prev, servicesOffered: '' }));
    }
  };

  const validate = () => {
    const errors = {};

    if (!formData.fullName.trim()) {
      errors.fullName = 'Full name is required';
    } else if (formData.fullName.trim().length < 3) {
      errors.fullName = 'Full name must contain at least 3 characters';
    }
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.mobile.trim()) {
      errors.mobile = 'Mobile number is required';
    } else if (!MOBILE_REGEX.test(formData.mobile.trim())) {
      errors.mobile = 'Enter a valid 10-digit mobile number';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must contain at least 8 characters';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (role === 'customer') {
      if (!formData.address.trim()) errors.address = 'Address is required';
      if (!formData.city.trim()) errors.city = 'City is required';
      if (!formData.pincode.trim()) {
        errors.pincode = 'Pincode is required';
      } else if (!/^[0-9]{6}$/.test(formData.pincode.trim())) {
        errors.pincode = 'Enter a valid 6-digit pincode';
      }
    } else {
      if (formData.tailorType === 'Shop-based' && !formData.shopName.trim()) {
        errors.shopName = 'Shop name is required for shop-based tailors';
      }
      if (!formData.location.trim()) errors.location = 'Location is required';
      if (formData.yearsOfExperience === '') {
        errors.yearsOfExperience = 'Years of experience is required';
      } else if (Number(formData.yearsOfExperience) < 0) {
        errors.yearsOfExperience = 'Experience cannot be negative';
      }
      if (formData.servicesOffered.length === 0) {
        errors.servicesOffered = 'Select at least one service you offer';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        role,
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        mobile: formData.mobile.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        ...(role === 'customer'
          ? {
              address: formData.address.trim(),
              city: formData.city.trim(),
              pincode: formData.pincode.trim(),
            }
          : {
              shopName: formData.shopName.trim(),
              tailorType: formData.tailorType,
              location: formData.location.trim(),
              yearsOfExperience: Number(formData.yearsOfExperience),
              servicesOffered: formData.servicesOffered,
            }),
      };

      const res = await registerUser(payload);
      setStatus({
        type: 'success',
        message: res.message || 'Account created successfully! Redirecting to login...',
      });

      setTimeout(() => {
        navigate('/login');
      }, 900);
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err.response?.data?.message ||
          'Registration failed. Please check your details and try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <Navbar />

      <main className="register-main">
        <div className="register-shell animate-fade-up">
          <div className="register-header">
            <h1>Join the SEWORA Community</h1>
            <p>Create your account and experience smarter tailoring.</p>
          </div>

          {/* Account Type Selection */}
          <div className="role-selector" role="tablist" aria-label="Account Type">
            <button
              type="button"
              role="tab"
              aria-selected={role === 'customer'}
              className={`role-card ${role === 'customer' ? 'active' : ''}`}
              onClick={() => handleRoleSwitch('customer')}
            >
              <span className="role-icon">
                <User size={22} />
              </span>
              <div>
                <strong>Customer</strong>
                <span>Book skilled tailors &amp; track orders</span>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={role === 'tailor'}
              className={`role-card ${role === 'tailor' ? 'active' : ''}`}
              onClick={() => handleRoleSwitch('tailor')}
            >
              <span className="role-icon">
                <Scissors size={22} />
              </span>
              <div>
                <strong>Tailor</strong>
                <span>Manage bookings &amp; studio workload</span>
              </div>
            </button>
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

          <form className="register-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="fullName" className="form-label">
                  Full Name
                </label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    className="form-input"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                  />
                </div>
                {fieldErrors.fullName && (
                  <span className="field-error">{fieldErrors.fullName}</span>
                )}
              </div>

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
                  />
                </div>
                {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="mobile" className="form-label">
                  Mobile Number
                </label>
                <div className="input-wrapper">
                  <Phone size={18} className="input-icon" />
                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    className="form-input"
                    placeholder="10-digit mobile number"
                    value={formData.mobile}
                    onChange={handleChange}
                  />
                </div>
                {fieldErrors.mobile && <span className="field-error">{fieldErrors.mobile}</span>}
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
                    placeholder="Minimum 6 characters"
                    value={formData.password}
                    onChange={handleChange}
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

              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">
                  Confirm Password
                </label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="form-input has-toggle"
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <span className="field-error">{fieldErrors.confirmPassword}</span>
                )}
              </div>

              {role === 'customer' ? (
                <>
                  <div className="form-group">
                    <label htmlFor="city" className="form-label">
                      City
                    </label>
                    <div className="input-wrapper">
                      <MapPin size={18} className="input-icon" />
                      <input
                        id="city"
                        name="city"
                        type="text"
                        className="form-input"
                        placeholder="e.g. Chennai"
                        value={formData.city}
                        onChange={handleChange}
                      />
                    </div>
                    {fieldErrors.city && <span className="field-error">{fieldErrors.city}</span>}
                  </div>

                  <div className="form-group form-span-2">
                    <label htmlFor="address" className="form-label">
                      Address
                    </label>
                    <div className="input-wrapper">
                      <MapPin size={18} className="input-icon" />
                      <input
                        id="address"
                        name="address"
                        type="text"
                        className="form-input"
                        placeholder="House / Street / Locality"
                        value={formData.address}
                        onChange={handleChange}
                      />
                    </div>
                    {fieldErrors.address && (
                      <span className="field-error">{fieldErrors.address}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="pincode" className="form-label">
                      Pincode
                    </label>
                    <input
                      id="pincode"
                      name="pincode"
                      type="text"
                      className="form-input no-icon"
                      placeholder="6-digit pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                    />
                    {fieldErrors.pincode && (
                      <span className="field-error">{fieldErrors.pincode}</span>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="form-group">
                    <label htmlFor="shopName" className="form-label">
                      Shop Name (Optional for Home-based)
                    </label>
                    <div className="input-wrapper">
                      <Store size={18} className="input-icon" />
                      <input
                        id="shopName"
                        name="shopName"
                        type="text"
                        className="form-input"
                        placeholder="Boutique or studio name"
                        value={formData.shopName}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="form-group form-span-2">
                    <span className="form-label">Tailor Type</span>
                    <div className="radio-group">
                      {['Home-based', 'Shop-based'].map((type) => (
                        <label
                          key={type}
                          className={`radio-pill ${formData.tailorType === type ? 'active' : ''}`}
                        >
                          <input
                            type="radio"
                            name="tailorType"
                            value={type}
                            checked={formData.tailorType === type}
                            onChange={handleChange}
                          />
                          <span>{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="location" className="form-label">
                      Location
                    </label>
                    <div className="input-wrapper">
                      <MapPin size={18} className="input-icon" />
                      <input
                        id="location"
                        name="location"
                        type="text"
                        className="form-input"
                        placeholder="Area & City (e.g. Adyar, Chennai)"
                        value={formData.location}
                        onChange={handleChange}
                      />
                    </div>
                    {fieldErrors.location && (
                      <span className="field-error">{fieldErrors.location}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="yearsOfExperience" className="form-label">
                      Years of Experience
                    </label>
                    <div className="input-wrapper">
                      <Briefcase size={18} className="input-icon" />
                      <input
                        id="yearsOfExperience"
                        name="yearsOfExperience"
                        type="number"
                        min="0"
                        className="form-input"
                        placeholder="e.g. 5"
                        value={formData.yearsOfExperience}
                        onChange={handleChange}
                      />
                    </div>
                    {fieldErrors.yearsOfExperience && (
                      <span className="field-error">{fieldErrors.yearsOfExperience}</span>
                    )}
                  </div>

                  <div className="form-group form-span-2">
                    <span className="form-label">Services Offered</span>
                    <div className="services-checklist">
                      {SERVICE_OPTIONS.map((service) => {
                        const checked = formData.servicesOffered.includes(service);
                        return (
                          <label
                            key={service}
                            className={`service-pill ${checked ? 'selected' : ''}`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleService(service)}
                            />
                            <span>{service}</span>
                          </label>
                        );
                      })}
                    </div>
                    {fieldErrors.servicesOffered && (
                      <span className="field-error">{fieldErrors.servicesOffered}</span>
                    )}
                  </div>
                </>
              )}
            </div>

            <button type="submit" className="btn btn-primary register-submit" disabled={loading}>
              {loading
                ? 'Creating Account...'
                : role === 'customer'
                  ? 'Create Customer Account'
                  : 'Create Tailor Account'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?
            <Link to="/login">Login</Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default Register;
