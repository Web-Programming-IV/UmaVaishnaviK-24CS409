import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ArrowLeft, Clock } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getBookingById } from '../services/seworaApi';
import '../styles/Dashboard.css';

const ORDER_MILESTONES = [
  'Booking Confirmed',
  'Measurement Verified',
  'Fabric Cutting',
  'Stitching in Progress',
  'Trial / Finishing',
  'Ready for Pickup',
  'Delivered',
];

const OrderTracking = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrder = async () => {
      setLoading(true);
      try {
        const res = await getBookingById(id);
        setBooking(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load order details.');
      } finally {
        setLoading(false);
      }
    };
    loadOrder();
  }, [id]);

  const currentIdx = booking ? ORDER_MILESTONES.indexOf(booking.status) : -1;

  return (
    <div className="sewora-page">
      <Navbar />
      <main className="sewora-main">
        <div className="container">
          <div style={{ marginBottom: '18px' }}>
            <Link to="/customer/dashboard" className="btn btn-outline btn-sm">
              <ArrowLeft size={15} /> Back to Dashboard
            </Link>
          </div>

          {error && <div className="alert-box error">{error}</div>}
          {loading ? (
            <div className="panel-card empty-state">Loading order tracking...</div>
          ) : (
            booking && (
              <div className="panel-card">
                <div className="page-header" style={{ marginBottom: '16px' }}>
                  <div>
                    <span className="eyebrow-pill">Live Order Tracking</span>
                    <h1>Order {booking.bookingId}</h1>
                    <p>
                      {booking.garmentType} • Tailor:{' '}
                      <strong>{booking.tailor?.shopName || 'SEWORA Tailor'}</strong>
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span
                      className={`status-badge ${
                        booking.status === 'Delivered'
                          ? 'delivered'
                          : booking.status === 'Rejected'
                          ? 'rejected'
                          : ''
                      }`}
                    >
                      {booking.status}
                    </span>
                    <div style={{ marginTop: '8px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      <Clock size={14} style={{ verticalAlign: 'text-bottom' }} /> Expected Delivery:{' '}
                      {new Date(booking.expectedDeliveryDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                {booking.status === 'Rejected' ? (
                  <div className="alert-box error">
                    This booking request was declined by the tailor. Please choose another tailor
                    from Explore Tailors.
                  </div>
                ) : (
                  <div className="milestones-list">
                    {ORDER_MILESTONES.map((step, index) => {
                      const isCompleted = currentIdx > index || booking.status === 'Delivered';
                      const isCurrent = currentIdx === index && booking.status !== 'Delivered';
                      return (
                        <div
                          key={step}
                          className={`milestone-step ${
                            isCompleted ? 'completed' : isCurrent ? 'current' : ''
                          }`}
                        >
                          <div className="milestone-dot">
                            {isCompleted ? <Check size={15} /> : index + 1}
                          </div>
                          <div>
                            <strong>{step}</strong>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                              {isCompleted
                                ? 'Completed'
                                : isCurrent
                                ? 'Current stage in progress'
                                : 'Upcoming milestone'}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default OrderTracking;
