import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Briefcase, Clock, ArrowRight, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getTailorById } from '../services/seworaApi';
import '../styles/Dashboard.css';

const TailorDetails = () => {
  const { id } = useParams();
  const [tailor, setTailor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTailor = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getTailorById(id);
        setTailor(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load tailor details.');
      } finally {
        setLoading(false);
      }
    };
    loadTailor();
  }, [id]);

  return (
    <div className="sewora-page">
      <Navbar />
      <main className="sewora-main">
        <div className="container">
          <div style={{ marginBottom: '18px' }}>
            <Link to="/tailors" className="btn btn-outline btn-sm">
              <ArrowLeft size={15} /> Back to Explore Tailors
            </Link>
          </div>

          {error && <div className="alert-box error">{error}</div>}
          {loading ? (
            <div className="panel-card empty-state">Loading tailor profile...</div>
          ) : (
            tailor && (
              <>
                <div className="panel-card">
                  <div className="page-header" style={{ marginBottom: '12px' }}>
                    <div>
                      <span className="eyebrow-pill">{tailor.tailorType}</span>
                      <h1>{tailor.shopName || tailor.user?.fullName}</h1>
                      <div className="tailor-meta">
                        <span>
                          <MapPin size={15} /> {tailor.location}
                        </span>
                        <span>
                          <Briefcase size={15} /> {tailor.yearsOfExperience} years experience
                        </span>
                        <span>
                          <Clock size={15} /> Working Hours: {tailor.workingHours || '9 AM - 7 PM'}
                        </span>
                      </div>
                    </div>
                    <Link to={`/book?tailorId=${tailor._id}`} className="btn btn-primary">
                      Book Stitching Service <ArrowRight size={16} />
                    </Link>
                  </div>

                  <div className="stats-grid" style={{ marginTop: '20px', marginBottom: 0 }}>
                    <div className="stat-card">
                      <div>
                        <div className="stat-value">{tailor.dailyCapacity || 8} hrs</div>
                        <div className="stat-label">Daily Capacity</div>
                      </div>
                    </div>
                    <div className="stat-card">
                      <div>
                        <div className="stat-value">
                          {tailor.workload?.activeWorkloadHours || 0} hrs
                        </div>
                        <div className="stat-label">Current Active Workload</div>
                      </div>
                    </div>
                    <div className="stat-card">
                      <div>
                        <div className="stat-value">
                          {tailor.workload?.suggestedDeliveryDate || 'Available'}
                        </div>
                        <div className="stat-label">Earliest Estimated Delivery</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="panel-card">
                  <div className="panel-header">
                    <h2>Tailoring Services &amp; Pricing</h2>
                  </div>
                  {tailor.services && tailor.services.length > 0 ? (
                    <div className="table-wrap">
                      <table className="sewora-table">
                        <thead>
                          <tr>
                            <th>Service Name</th>
                            <th>Garment Type</th>
                            <th>Est. Hours</th>
                            <th>Price</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tailor.services.map((srv) => (
                            <tr key={srv._id}>
                              <td>
                                <strong>{srv.serviceName}</strong>
                                {srv.description && (
                                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                    {srv.description}
                                  </div>
                                )}
                              </td>
                              <td>{srv.garmentType}</td>
                              <td>{srv.estimatedStitchingHours} hrs</td>
                              <td>
                                <strong>₹{srv.price}</strong>
                              </td>
                              <td>
                                <Link
                                  to={`/book?tailorId=${tailor._id}&serviceId=${srv._id}`}
                                  className="btn btn-outline btn-sm"
                                >
                                  Select &amp; Book
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="empty-state">
                      No custom services listed yet. You can still request a booking from{' '}
                      <Link to={`/book?tailorId=${tailor._id}`}>Book Service</Link>.
                    </p>
                  )}
                </div>
              </>
            )
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TailorDetails;
