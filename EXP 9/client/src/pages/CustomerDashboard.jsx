import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Ruler,
  Search,
  Scissors,
  ArrowRight,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getBookings } from '../services/seworaApi';
import { getSocket } from '../services/socket';
import '../styles/Dashboard.css';

const CustomerDashboard = () => {
  const storedUserRaw =
    localStorage.getItem('sewora_user') || sessionStorage.getItem('sewora_user');
  const currentUser = storedUserRaw ? JSON.parse(storedUserRaw) : null;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [socketConnected, setSocketConnected] = useState(false);
  const [liveNotice, setLiveNotice] = useState('');

  useEffect(() => {
    const loadBookings = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await getBookings({
          customerId: currentUser.id || currentUser._id,
        });
        setBookings(res.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load bookings.');
      } finally {
        setLoading(false);
      }
    };
    loadBookings();

    const socket = getSocket();
    setSocketConnected(socket.connected);

    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => setSocketConnected(false);
    const onStatusUpdated = ({ booking, notification }) => {
      const currentId = currentUser?.id || currentUser?._id;
      const bookingCustomerId = booking?.customer?._id || booking?.customer;
      if (!currentId || bookingCustomerId === currentId) {
        setBookings((prev) =>
          prev.map((item) => (item._id === booking._id ? booking : item))
        );
        setLiveNotice(notification || `Order updated to "${booking.status}"`);
      }
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('booking:statusUpdated', onStatusUpdated);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('booking:statusUpdated', onStatusUpdated);
    };
  }, []);

  const totalBookings = bookings.length;
  const completedOrders = bookings.filter((b) => b.status === 'Delivered').length;
  const activeOrders = bookings.filter(
    (b) => !['Delivered', 'Rejected'].includes(b.status)
  ).length;
  const upcomingDeliveries = bookings
    .filter((b) => !['Delivered', 'Rejected'].includes(b.status))
    .slice(0, 3);

  return (
    <div className="sewora-page">
      <Navbar />
      <main className="sewora-main">
        <div className="container">
          <div className="page-header">
            <div>
              <span className="eyebrow-pill">Customer Workspace</span>
              <h1>
                Welcome back, {currentUser?.fullName || 'Customer'}!
              </h1>
              <p>
                Track your tailoring orders, manage saved measurements, and book your next outfit.
              </p>
            </div>
            <div className="quick-actions">
              <Link to="/tailors" className="btn btn-outline btn-sm">
                <Search size={15} /> Find Nearby Tailors
              </Link>
              <Link to="/measurements" className="btn btn-outline btn-sm">
                <Ruler size={15} /> My Measurements
              </Link>
              <Link to="/book" className="btn btn-primary btn-sm">
                Book Stitching <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {error && <div className="alert-box error">{error}</div>}
          {liveNotice && (
            <div className="alert-box success">
              Live update ({socketConnected ? 'Socket Connected' : 'Reconnecting...'}): {liveNotice}
            </div>
          )}

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <Scissors size={22} />
              </div>
              <div>
                <div className="stat-value">{totalBookings}</div>
                <div className="stat-label">Total Bookings</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <Clock size={22} />
              </div>
              <div>
                <div className="stat-value">{activeOrders}</div>
                <div className="stat-label">Active Orders</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <div className="stat-value">{completedOrders}</div>
                <div className="stat-label">Completed Orders</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <CalendarCheck size={22} />
              </div>
              <div>
                <div className="stat-value">{upcomingDeliveries.length}</div>
                <div className="stat-label">Upcoming Deliveries</div>
              </div>
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-header">
              <h2>Recent Bookings &amp; Order Tracking</h2>
              <Link to="/book" className="btn btn-outline btn-sm">
                + New Booking
              </Link>
            </div>

            {loading ? (
              <div className="empty-state">Loading your bookings...</div>
            ) : bookings.length === 0 ? (
              <div className="empty-state">
                No bookings yet. <Link to="/tailors">Explore nearby tailors</Link> to place your
                first stitching order.
              </div>
            ) : (
              <div className="table-wrap">
                <table className="sewora-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Tailor</th>
                      <th>Garment</th>
                      <th>Expected Delivery</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Track</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b._id}>
                        <td>
                          <strong>{b.bookingId}</strong>
                        </td>
                        <td>{b.tailor?.shopName || b.tailor?.user?.fullName || 'Tailor'}</td>
                        <td>{b.garmentType}</td>
                        <td>
                          {b.expectedDeliveryDate
                            ? new Date(b.expectedDeliveryDate).toLocaleDateString()
                            : 'TBD'}
                        </td>
                        <td>₹{b.amount}</td>
                        <td>
                          <span
                            className={`status-badge ${
                              b.status === 'Delivered'
                                ? 'delivered'
                                : b.status === 'Rejected'
                                ? 'rejected'
                                : ''
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td>
                          <Link to={`/orders/${b._id}`} className="btn btn-outline btn-sm">
                            Track Order
                          </Link>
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

export default CustomerDashboard;
