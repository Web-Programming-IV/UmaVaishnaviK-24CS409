import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Briefcase, Sparkles, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getTailors } from '../services/seworaApi';
import '../styles/Dashboard.css';

const SERVICES_FILTER = [
  '',
  'Blouse',
  'Chudithar',
  'Salwar',
  'Custom Dress',
  'Pants',
  'Alterations',
];

const ExploreTailors = () => {
  const [tailors, setTailors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    service: '',
    tailorType: '',
    maxPrice: '',
    sortBy: '',
  });

  const fetchTailors = async (activeFilters = filters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v) params[k] = v;
      });
      const res = await getTailors(params);
      setTailors(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load tailors from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTailors();
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...filters, [name]: value };
    setFilters(updated);
    fetchTailors(updated);
  };

  return (
    <div className="sewora-page">
      <Navbar />
      <main className="sewora-main">
        <div className="container">
          <div className="page-header">
            <div>
              <span className="eyebrow-pill">
                <Sparkles size={14} /> Verified Tailors &amp; Boutiques
              </span>
              <h1>Explore Skilled Tailors</h1>
              <p>
                Discover nearby tailoring shops and home-based tailors with live capacity and
                realistic delivery estimates.
              </p>
            </div>
            <Link to="/book" className="btn btn-primary">
              Book Stitching Service <ArrowRight size={16} />
            </Link>
          </div>

          <div className="filters-bar">
            <div className="filter-field">
              <label htmlFor="search">Search Tailor / Shop</label>
              <input
                id="search"
                name="search"
                className="sewora-input"
                placeholder="Name or boutique..."
                value={filters.search}
                onChange={handleFilterChange}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="location">Location</label>
              <input
                id="location"
                name="location"
                className="sewora-input"
                placeholder="e.g. T. Nagar, Chennai"
                value={filters.location}
                onChange={handleFilterChange}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="service">Service</label>
              <select
                id="service"
                name="service"
                className="sewora-select"
                value={filters.service}
                onChange={handleFilterChange}
              >
                {SERVICES_FILTER.map((s) => (
                  <option key={s || 'all'} value={s}>
                    {s || 'All Services'}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="tailorType">Tailor Type</label>
              <select
                id="tailorType"
                name="tailorType"
                className="sewora-select"
                value={filters.tailorType}
                onChange={handleFilterChange}
              >
                <option value="">All Types</option>
                <option value="Shop-based">Shop-based</option>
                <option value="Home-based">Home-based</option>
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="maxPrice">Max Starting Price (₹)</label>
              <input
                id="maxPrice"
                name="maxPrice"
                type="number"
                className="sewora-input"
                placeholder="e.g. 1500"
                value={filters.maxPrice}
                onChange={handleFilterChange}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="sortBy">Sort By</label>
              <select
                id="sortBy"
                name="sortBy"
                className="sewora-select"
                value={filters.sortBy}
                onChange={handleFilterChange}
              >
                <option value="">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="availability">Fastest Availability</option>
              </select>
            </div>
          </div>

          {error && <div className="alert-box error">{error}</div>}

          {loading ? (
            <div className="panel-card empty-state">Loading tailors from MongoDB...</div>
          ) : tailors.length === 0 ? (
            <div className="panel-card empty-state">
              No tailors matched your filters. Try clearing a filter or register a new tailor.
            </div>
          ) : (
            <div className="tailors-grid">
              {tailors.map((tailor) => (
                <article key={tailor._id} className="tailor-card">
                  <div className="tailor-card-media">
                    <img
                      src={tailor.profileImage || '/images/hero-tailor.jpg'}
                      alt={tailor.shopName || tailor.user?.fullName || 'Tailor'}
                    />
                    <span className="tailor-type-badge">{tailor.tailorType}</span>
                  </div>
                  <div className="tailor-card-body">
                    <h2 className="tailor-card-title">
                      {tailor.shopName || tailor.user?.fullName || 'SEWORA Tailor'}
                    </h2>
                    <div className="tailor-meta">
                      <span>
                        <MapPin size={14} /> {tailor.location}
                      </span>
                      <span>
                        <Briefcase size={14} /> {tailor.yearsOfExperience} yrs exp
                      </span>
                    </div>
                    <div className="chip-row">
                      {(tailor.servicesOffered || []).map((srv) => (
                        <span key={srv} className="chip">
                          {srv}
                        </span>
                      ))}
                    </div>
                    <div className="tailor-meta">
                      <span>
                        <Clock size={14} /> Est. Delivery: {tailor.workload?.estimatedDays || 2}{' '}
                        day(s)
                      </span>
                      <span>
                        Capacity: {tailor.workload?.remainingCapacityToday ?? tailor.dailyCapacity}h
                        free
                      </span>
                    </div>
                    <div className="tailor-card-footer">
                      <div>
                        <small style={{ color: 'var(--text-muted)', display: 'block' }}>
                          Starting from
                        </small>
                        <strong>
                          {tailor.minPrice > 0 ? `₹${tailor.minPrice}` : 'Custom Quote'}
                        </strong>
                      </div>
                      <Link to={`/tailors/${tailor._id}`} className="btn btn-outline btn-sm">
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ExploreTailors;
