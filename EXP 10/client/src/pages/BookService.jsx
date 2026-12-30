import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { CalendarCheck, Clock, Sparkles, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  getTailors,
  getTailorAvailability,
  getServices,
  getMeasurements,
  createBooking,
} from '../services/seworaApi';
import '../styles/Dashboard.css';

const GARMENT_DEFAULTS = {
  Blouse: { hours: 4, price: 850 },
  Chudithar: { hours: 5, price: 1100 },
  Salwar: { hours: 5, price: 1050 },
  'Custom Dress': { hours: 8, price: 2200 },
  Pants: { hours: 3, price: 650 },
  Alterations: { hours: 2, price: 350 },
};

const BookService = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTailor = searchParams.get('tailorId') || '';
  const initialService = searchParams.get('serviceId') || '';

  const storedUserRaw =
    localStorage.getItem('sewora_user') || sessionStorage.getItem('sewora_user');
  const currentUser = storedUserRaw ? JSON.parse(storedUserRaw) : null;

  const [tailors, setTailors] = useState([]);
  const [services, setServices] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [availability, setAvailability] = useState(null);

  const [form, setForm] = useState({
    tailor: initialTailor,
    service: initialService,
    garmentType: 'Blouse',
    fabricType: '',
    measurementReference: '',
    instructions: '',
    bookingDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: '',
    designImage: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const tRes = await getTailors();
        setTailors(tRes.data || []);
        if (currentUser) {
          const mRes = await getMeasurements().catch(() => ({ data: [] }));
          setMeasurements(mRes.data || []);
        }
      } catch {
        setStatus({ type: 'error', message: 'Failed to load tailors.' });
      }
    };
    loadInitial();
  }, []);

  useEffect(() => {
    if (!form.tailor) {
      setServices([]);
      setAvailability(null);
      return;
    }
    const loadTailorData = async () => {
      try {
        const sRes = await getServices({ tailorId: form.tailor });
        setServices(sRes.data || []);
      } catch {
        setServices([]);
      }
    };
    loadTailorData();
  }, [form.tailor]);

  const selectedService = services.find((s) => s._id === form.service);
  const estimatedHours =
    selectedService?.estimatedStitchingHours ||
    GARMENT_DEFAULTS[form.garmentType]?.hours ||
    3;
  const amount =
    selectedService?.price ?? GARMENT_DEFAULTS[form.garmentType]?.price ?? 750;

  useEffect(() => {
    if (!form.tailor) return;
    const checkAvailability = async () => {
      try {
        const res = await getTailorAvailability(form.tailor, estimatedHours);
        setAvailability(res.data);
        if (res.data?.suggestedDeliveryDate && !form.expectedDeliveryDate) {
          setForm((prev) => ({
            ...prev,
            expectedDeliveryDate: res.data.suggestedDeliveryDate,
          }));
        }
      } catch {
        setAvailability(null);
      }
    };
    checkAvailability();
  }, [form.tailor, estimatedHours]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFieldErrors((prev) => ({
        ...prev,
        designImage: 'Please upload a valid image file (JPG, PNG, WebP).',
      }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFieldErrors((prev) => ({
        ...prev,
        designImage: 'Design reference image must be under 2 MB.',
      }));
      return;
    }
    setFieldErrors((prev) => ({ ...prev, designImage: '' }));
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, designImage: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const validateBooking = () => {
    const errors = {};
    if (!form.tailor) errors.tailor = 'Please select a tailor';
    if (!form.garmentType) errors.garmentType = 'Please select a garment type';
    if (!form.fabricType.trim()) errors.fabricType = 'Fabric type is required';
    if (!form.bookingDate) errors.bookingDate = 'Booking date is required';
    if (!form.expectedDeliveryDate) {
      errors.expectedDeliveryDate = 'Preferred delivery date is required';
    } else if (
      availability?.suggestedDeliveryDate &&
      form.expectedDeliveryDate < availability.suggestedDeliveryDate
    ) {
      errors.expectedDeliveryDate = `Tailor capacity is full before ${availability.suggestedDeliveryDate}`;
    }
    setFieldErrors((prev) => ({ ...prev, ...errors }));
    return Object.keys(errors).length === 0 && !fieldErrors.designImage;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (!currentUser) {
      setStatus({
        type: 'error',
        message: 'Please login as a customer before submitting a booking.',
      });
      return;
    }

    if (!validateBooking()) {
      setStatus({
        type: 'error',
        message: 'Please fix the highlighted booking form errors before submitting.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await createBooking({
        customer: currentUser.id || currentUser._id,
        tailor: form.tailor,
        service: form.service || undefined,
        garmentType: form.garmentType,
        fabricType: form.fabricType,
        measurementReference: form.measurementReference,
        instructions: form.instructions,
        bookingDate: form.bookingDate,
        expectedDeliveryDate: form.expectedDeliveryDate,
        estimatedHours,
        amount,
        designImage: form.designImage,
      });

      setStatus({
        type: 'success',
        message: `Booking ${res.data?.bookingId || ''} confirmed! Redirecting to order tracking...`,
      });
      setTimeout(() => {
        navigate(`/orders/${res.data._id}`);
      }, 1000);
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Unable to create booking.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sewora-page">
      <Navbar />
      <main className="sewora-main">
        <div className="container">
          <div className="page-header">
            <div>
              <span className="eyebrow-pill">
                <Sparkles size={14} /> Smart Workload Scheduling
              </span>
              <h1>Book a Stitching Service</h1>
              <p>
                Choose your tailor, garment style, and measurements. SEWORA calculates realistic
                delivery dates from live tailor capacity.
              </p>
            </div>
            <Link to="/measurements" className="btn btn-outline btn-sm">
              Manage Measurement Passport
            </Link>
          </div>

          {status.message && (
            <div className={`alert-box ${status.type}`}>{status.message}</div>
          )}

          <form onSubmit={handleSubmit} className="panel-card" noValidate>
            <div className="form-grid-2">
              <div className="field-group">
                <label htmlFor="tailor">Select Tailor *</label>
                <select
                  id="tailor"
                  className="sewora-select"
                  value={form.tailor}
                  onChange={(e) => {
                    setFieldErrors((p) => ({ ...p, tailor: '' }));
                    setForm((prev) => ({
                      ...prev,
                      tailor: e.target.value,
                      service: '',
                      expectedDeliveryDate: '',
                    }));
                  }}
                >
                  <option value="">-- Choose a Tailor --</option>
                  {tailors.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.shopName || t.user?.fullName} ({t.location})
                    </option>
                  ))}
                </select>
                {fieldErrors.tailor && <span className="field-error">{fieldErrors.tailor}</span>}
              </div>

              <div className="field-group">
                <label htmlFor="service">Tailor Service (Optional)</label>
                <select
                  id="service"
                  className="sewora-select"
                  value={form.service}
                  onChange={(e) => {
                    const srv = services.find((s) => s._id === e.target.value);
                    setForm((prev) => ({
                      ...prev,
                      service: e.target.value,
                      garmentType: srv ? srv.garmentType : prev.garmentType,
                    }));
                  }}
                >
                  <option value="">-- Standard Garment Stitching --</option>
                  {services.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.serviceName} (₹{s.price} • {s.estimatedStitchingHours}h)
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="garmentType">Garment Type *</label>
                <select
                  id="garmentType"
                  className="sewora-select"
                  value={form.garmentType}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, garmentType: e.target.value }))
                  }
                >
                  {Object.keys(GARMENT_DEFAULTS).map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="fabricType">Fabric Type *</label>
                <input
                  id="fabricType"
                  className="sewora-input"
                  placeholder="e.g. Kanchipuram Silk, Cotton, Georgette"
                  value={form.fabricType}
                  onChange={(e) => {
                    setFieldErrors((p) => ({ ...p, fabricType: '' }));
                    setForm((prev) => ({ ...prev, fabricType: e.target.value }));
                  }}
                />
                {fieldErrors.fabricType && (
                  <span className="field-error">{fieldErrors.fabricType}</span>
                )}
              </div>

              <div className="field-group">
                <label htmlFor="measurementReference">Saved Measurement Profile</label>
                <select
                  id="measurementReference"
                  className="sewora-select"
                  value={form.measurementReference}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      measurementReference: e.target.value,
                    }))
                  }
                >
                  <option value="">-- Provide at Drop-off / Select Saved --</option>
                  {measurements.map((m) => (
                    <option key={m._id} value={`${m.label} (${m.garmentCategory})`}>
                      {m.label} ({m.garmentCategory})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="designImage">Upload Design Reference Image</label>
                <input
                  id="designImage"
                  type="file"
                  accept="image/*"
                  className="sewora-input"
                  onChange={handleImageUpload}
                />
                {fieldErrors.designImage && (
                  <span className="field-error">{fieldErrors.designImage}</span>
                )}
              </div>

              <div className="field-group">
                <label htmlFor="bookingDate">Booking Date *</label>
                <input
                  id="bookingDate"
                  type="date"
                  className="sewora-input"
                  value={form.bookingDate}
                  onChange={(e) => {
                    setFieldErrors((p) => ({ ...p, bookingDate: '' }));
                    setForm((prev) => ({ ...prev, bookingDate: e.target.value }));
                  }}
                />
                {fieldErrors.bookingDate && (
                  <span className="field-error">{fieldErrors.bookingDate}</span>
                )}
              </div>

              <div className="field-group">
                <label htmlFor="expectedDeliveryDate">Preferred Delivery Date *</label>
                <input
                  id="expectedDeliveryDate"
                  type="date"
                  className="sewora-input"
                  min={availability?.suggestedDeliveryDate || form.bookingDate}
                  value={form.expectedDeliveryDate}
                  onChange={(e) => {
                    setFieldErrors((p) => ({ ...p, expectedDeliveryDate: '' }));
                    setForm((prev) => ({
                      ...prev,
                      expectedDeliveryDate: e.target.value,
                    }));
                  }}
                />
                {fieldErrors.expectedDeliveryDate && (
                  <span className="field-error">{fieldErrors.expectedDeliveryDate}</span>
                )}
              </div>
            </div>

            <div className="field-group" style={{ marginTop: '16px' }}>
              <label htmlFor="instructions">Special Stitching Instructions</label>
              <textarea
                id="instructions"
                rows={3}
                className="sewora-textarea"
                placeholder="Neckline style, sleeve length, lining preference, piping..."
                value={form.instructions}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, instructions: e.target.value }))
                }
              />
            </div>

            <div
              className="panel-card"
              style={{
                marginTop: '20px',
                background: 'var(--cream)',
                marginBottom: '20px',
              }}
            >
              <div className="tailor-meta" style={{ justifyContent: 'space-between' }}>
                <span>
                  <Clock size={16} /> Estimated Stitching Time:{' '}
                  <strong>{estimatedHours} hours</strong>
                </span>
                <span>
                  <CalendarCheck size={16} /> Earliest Workload-Safe Delivery:{' '}
                  <strong>
                    {availability?.suggestedDeliveryDate || 'Select a tailor'}
                  </strong>
                </span>
                <span>
                  Estimated Price: <strong>₹{amount}</strong>
                </span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Confirming Booking...' : 'Confirm Stitching Booking'}
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default BookService;
