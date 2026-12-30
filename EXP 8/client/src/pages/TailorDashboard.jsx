import { useEffect, useState } from 'react';
import {
  Scissors,
  Clock,
  CheckCircle2,
  AlertCircle,
  CalendarCheck,
  Plus,
  Trash2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  getBookings,
  updateBooking,
  getServices,
  createService,
  deleteService,
  getTailorAvailability,
} from '../services/seworaApi';
import { getSocket } from '../services/socket';
import '../styles/Dashboard.css';

const MILESTONES = [
  'Pending',
  'Booking Confirmed',
  'Measurement Verified',
  'Fabric Cutting',
  'Stitching in Progress',
  'Trial / Finishing',
  'Ready for Pickup',
  'Delivered',
  'Rejected',
];

const TailorDashboard = () => {
  const storedUserRaw =
    localStorage.getItem('sewora_user') || sessionStorage.getItem('sewora_user');
  const currentUser = storedUserRaw ? JSON.parse(storedUserRaw) : null;
  const tailorId = currentUser?.tailorProfile?._id;

  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [workload, setWorkload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({ type: '', message: '' });

  const [newService, setNewService] = useState({
    serviceName: '',
    garmentType: 'Blouse',
    price: '',
    estimatedStitchingHours: '',
    description: '',
  });
  const [serviceErrors, setServiceErrors] = useState({});

  const loadDashboard = async () => {
    if (!tailorId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [bRes, sRes, wRes] = await Promise.all([
        getBookings({ tailorId }),
        getServices({ tailorId }),
        getTailorAvailability(tailorId, 2),
      ]);
      setBookings(bRes.data || []);
      setServices(sRes.data || []);
      setWorkload(wRes.data || null);
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Unable to load tailor dashboard.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();

    const socket = getSocket();
    const onNewBooking = ({ booking, notification }) => {
      const bookingTailorId = booking?.tailor?._id || booking?.tailor;
      if (!tailorId || bookingTailorId === tailorId) {
        setBookings((prev) => {
          if (prev.some((b) => b._id === booking._id)) return prev;
          return [booking, ...prev];
        });
        setStatus({
          type: 'success',
          message: notification || 'New booking received in real time!',
        });
      }
    };
    const onStatusUpdated = ({ booking }) => {
      const bookingTailorId = booking?.tailor?._id || booking?.tailor;
      if (!tailorId || bookingTailorId === tailorId) {
        setBookings((prev) =>
          prev.map((item) => (item._id === booking._id ? booking : item))
        );
      }
    };

    socket.on('booking:new', onNewBooking);
    socket.on('booking:statusUpdated', onStatusUpdated);

    return () => {
      socket.off('booking:new', onNewBooking);
      socket.off('booking:statusUpdated', onStatusUpdated);
    };
  }, [tailorId]);

  const handleStatusChange = async (bookingId, nextStatus) => {
    try {
      await updateBooking(bookingId, { status: nextStatus });
      setStatus({ type: 'success', message: `Order updated to "${nextStatus}"` });
      loadDashboard();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update booking status.',
      });
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!tailorId) return;

    const errors = {};
    if (!newService.serviceName.trim()) errors.serviceName = 'Service name is required';
    if (!newService.garmentType) errors.garmentType = 'Garment category is required';
    if (!newService.price || Number(newService.price) <= 0) {
      errors.price = 'Price must be a positive amount';
    }
    if (!newService.estimatedStitchingHours || Number(newService.estimatedStitchingHours) <= 0) {
      errors.estimatedStitchingHours = 'Estimated stitching hours must be positive';
    }
    if (!newService.description.trim()) errors.description = 'Description is required';

    setServiceErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatus({ type: 'error', message: 'Please fix the highlighted service form errors.' });
      return;
    }

    try {
      await createService({
        tailor: tailorId,
        serviceName: newService.serviceName,
        garmentType: newService.garmentType,
        price: Number(newService.price),
        estimatedStitchingHours: Number(newService.estimatedStitchingHours),
        description: newService.description,
      });
      setNewService({
        serviceName: '',
        garmentType: 'Blouse',
        price: '',
        estimatedStitchingHours: '',
        description: '',
      });
      setStatus({ type: 'success', message: 'Service added successfully!' });
      loadDashboard();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to add service.',
      });
    }
  };

  const handleDeleteService = async (id) => {
    try {
      await deleteService(id);
      loadDashboard();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete service.',
      });
    }
  };

  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const activeCount = bookings.filter(
    (b) => !['Pending', 'Delivered', 'Rejected'].includes(b.status)
  ).length;
  const completedCount = bookings.filter((b) => b.status === 'Delivered').length;
  const workloadPct = workload
    ? Math.min(
        100,
        Math.round(
          (workload.activeWorkloadHours /
            Math.max(1, workload.effectiveDailyCapacity * 3)) *
            100
        )
      )
    : 0;

  return (
    <div className="sewora-page">
      <Navbar />
      <main className="sewora-main">
        <div className="container">
          <div className="page-header">
            <div>
              <span className="eyebrow-pill">Tailor Studio Workspace</span>
              <h1>
                {currentUser?.tailorProfile?.shopName ||
                  currentUser?.fullName ||
                  'Tailor Dashboard'}
              </h1>
              <p>
                Manage customer booking requests, stitching workload, order milestones, and
                service pricing.
              </p>
            </div>
          </div>

          {status.message && (
            <div className={`alert-box ${status.type}`}>{status.message}</div>
          )}

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <Scissors size={22} />
              </div>
              <div>
                <div className="stat-value">{bookings.length}</div>
                <div className="stat-label">Total Bookings</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <AlertCircle size={22} />
              </div>
              <div>
                <div className="stat-value">{pendingCount}</div>
                <div className="stat-label">Pending Requests</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <Clock size={22} />
              </div>
              <div>
                <div className="stat-value">{activeCount}</div>
                <div className="stat-label">Active Orders</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <div className="stat-value">{completedCount}</div>
                <div className="stat-label">Completed Orders</div>
              </div>
            </div>
          </div>

          {workload && (
            <div className="panel-card">
              <div className="panel-header">
                <h2>
                  <CalendarCheck size={18} style={{ verticalAlign: 'text-bottom' }} /> Workload
                  Overview
                </h2>
                <span>
                  {workload.activeWorkloadHours}h queued • {workload.effectiveDailyCapacity}h/day
                  effective capacity
                </span>
              </div>
              <div className="workload-bar-bg">
                <div className="workload-bar-fill" style={{ width: `${workloadPct}%` }} />
              </div>
              <p style={{ marginTop: '10px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Next open delivery slot suggested for new orders:{' '}
                <strong>{workload.suggestedDeliveryDate}</strong>
              </p>
            </div>
          )}

          <div className="panel-card">
            <div className="panel-header">
              <h2>Customer Booking Requests &amp; Order Management</h2>
            </div>
            {loading ? (
              <div className="empty-state">Loading bookings...</div>
            ) : bookings.length === 0 ? (
              <div className="empty-state">No customer bookings assigned yet.</div>
            ) : (
              <div className="table-wrap">
                <table className="sewora-table">
                  <thead>
                    <tr>
                      <th>Booking</th>
                      <th>Customer</th>
                      <th>Garment &amp; Fabric</th>
                      <th>Delivery</th>
                      <th>Design</th>
                      <th>Status / Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b._id}>
                        <td>
                          <strong>{b.bookingId}</strong>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {b.estimatedHours}h • ₹{b.amount}
                          </div>
                        </td>
                        <td>
                          <div>{b.customer?.fullName || 'Customer'}</div>
                          <small style={{ color: 'var(--text-muted)' }}>
                            {b.customer?.mobile}
                          </small>
                        </td>
                        <td>
                          <div>{b.garmentType}</div>
                          <small style={{ color: 'var(--text-muted)' }}>
                            {b.fabricType || 'Standard'} • {b.measurementReference || 'Drop-off'}
                          </small>
                        </td>
                        <td>
                          {b.expectedDeliveryDate
                            ? new Date(b.expectedDeliveryDate).toLocaleDateString()
                            : 'TBD'}
                        </td>
                        <td>
                          {b.designImage ? (
                            <img
                              src={b.designImage}
                              alt="Design ref"
                              style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '8px',
                                objectFit: 'cover',
                              }}
                            />
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              None
                            </span>
                          )}
                        </td>
                        <td>
                          {b.status === 'Pending' ? (
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleStatusChange(b._id, 'Booking Confirmed')}
                              >
                                Accept
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => handleStatusChange(b._id, 'Rejected')}
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <select
                              className="sewora-select"
                              style={{ minWidth: '170px' }}
                              value={b.status}
                              onChange={(e) => handleStatusChange(b._id, e.target.value)}
                            >
                              {MILESTONES.map((m) => (
                                <option key={m} value={m}>
                                  {m}
                                </option>
                              ))}
                            </select>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="panel-card">
            <div className="panel-header">
              <h2>Service Management</h2>
            </div>

            <form onSubmit={handleAddService} style={{ marginBottom: '22px' }} noValidate>
              <div className="form-grid-2">
                <div className="field-group">
                  <label htmlFor="s-name">Service Name *</label>
                  <input
                    id="s-name"
                    className="sewora-input"
                    placeholder="e.g. Designer Saree Blouse"
                    value={newService.serviceName}
                    onChange={(e) => {
                      setServiceErrors((p) => ({ ...p, serviceName: '' }));
                      setNewService((p) => ({ ...p, serviceName: e.target.value }));
                    }}
                  />
                  {serviceErrors.serviceName && (
                    <span className="field-error">{serviceErrors.serviceName}</span>
                  )}
                </div>
                <div className="field-group">
                  <label htmlFor="s-garment">Garment Type *</label>
                  <select
                    id="s-garment"
                    className="sewora-select"
                    value={newService.garmentType}
                    onChange={(e) =>
                      setNewService((p) => ({ ...p, garmentType: e.target.value }))
                    }
                  >
                    <option value="Blouse">Blouse</option>
                    <option value="Chudithar">Chudithar</option>
                    <option value="Salwar">Salwar</option>
                    <option value="Custom Dress">Custom Dress</option>
                    <option value="Pants">Pants</option>
                    <option value="Alterations">Alterations</option>
                  </select>
                </div>
                <div className="field-group">
                  <label htmlFor="s-price">Price (₹) *</label>
                  <input
                    id="s-price"
                    type="number"
                    className="sewora-input"
                    placeholder="e.g. 950"
                    value={newService.price}
                    onChange={(e) => {
                      setServiceErrors((p) => ({ ...p, price: '' }));
                      setNewService((p) => ({ ...p, price: e.target.value }));
                    }}
                  />
                  {serviceErrors.price && (
                    <span className="field-error">{serviceErrors.price}</span>
                  )}
                </div>
                <div className="field-group">
                  <label htmlFor="s-hours">Estimated Stitching Hours *</label>
                  <input
                    id="s-hours"
                    type="number"
                    step="0.5"
                    className="sewora-input"
                    placeholder="e.g. 4"
                    value={newService.estimatedStitchingHours}
                    onChange={(e) => {
                      setServiceErrors((p) => ({ ...p, estimatedStitchingHours: '' }));
                      setNewService((p) => ({
                        ...p,
                        estimatedStitchingHours: e.target.value,
                      }));
                    }}
                  />
                  {serviceErrors.estimatedStitchingHours && (
                    <span className="field-error">{serviceErrors.estimatedStitchingHours}</span>
                  )}
                </div>
              </div>
              <div className="field-group" style={{ marginTop: '12px' }}>
                <label htmlFor="s-desc">Description *</label>
                <input
                  id="s-desc"
                  className="sewora-input"
                  placeholder="Describe stitching finish, lining, or custom options"
                  value={newService.description}
                  onChange={(e) => {
                    setServiceErrors((p) => ({ ...p, description: '' }));
                    setNewService((p) => ({ ...p, description: e.target.value }));
                  }}
                />
                {serviceErrors.description && (
                  <span className="field-error">{serviceErrors.description}</span>
                )}
              </div>
              <div style={{ marginTop: '14px' }}>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Plus size={15} /> Add Service
                </button>
              </div>
            </form>

            {services.length > 0 && (
              <div className="table-wrap">
                <table className="sewora-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Category</th>
                      <th>Hours</th>
                      <th>Price</th>
                      <th>Remove</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((srv) => (
                      <tr key={srv._id}>
                        <td>
                          <strong>{srv.serviceName}</strong>
                        </td>
                        <td>{srv.garmentType}</td>
                        <td>{srv.estimatedStitchingHours}h</td>
                        <td>₹{srv.price}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleDeleteService(srv._id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TailorDashboard;
