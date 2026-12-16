import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  MapPin,
  CalendarCheck,
  Clock,
  Ruler,
  Search,
  UserCheck,
  ClipboardList,
  Activity,
  Scissors,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import '../styles/Home.css';

const SERVICES = [
  {
    title: 'Blouse Stitching',
    description:
      'Precision-fitted designer, bridal, and everyday saree blouses crafted to your exact measurements.',
    image: '/images/service-blouse.jpg',
  },
  {
    title: 'Chudithar Stitching',
    description:
      'Graceful chudithar sets with custom necklines, neat piping, and comfortable all-day tailoring.',
    image: '/images/service-chudithar.jpg',
  },
  {
    title: 'Salwar Stitching',
    description:
      'Classic and contemporary salwar kameez silhouettes tailored for festive and daily wear.',
    image: '/images/service-salwar.jpg',
  },
  {
    title: 'Custom Dress Design',
    description:
      'Bespoke western, fusion, and occasion dresses brought to life from your inspiration and fabric.',
    image: '/images/service-custom-dress.jpg',
  },
  {
    title: 'Pant Stitching',
    description:
      'Sharp formal trousers, palazzos, and tapered pants stitched for clean drape and perfect comfort.',
    image: '/images/service-pant.jpg',
  },
  {
    title: 'Alterations',
    description:
      'Quick, reliable hemming, resizing, and garment restyling so your favourite outfits fit like new.',
    image: '/images/service-alterations.jpg',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Discover',
    description: 'Find nearby local tailoring shops and verified home-based tailors.',
    icon: Search,
  },
  {
    step: '02',
    title: 'Choose',
    description: 'Select your preferred tailor by expertise, services, and availability.',
    icon: UserCheck,
  },
  {
    step: '03',
    title: 'Book',
    description: 'Submit your stitching requirements, style preferences, and measurements.',
    icon: ClipboardList,
  },
  {
    step: '04',
    title: 'Track',
    description: 'Follow your order progress with realistic, workload-aware delivery dates.',
    icon: Activity,
  },
];

const FEATURES = [
  {
    title: 'Nearby Tailor Discovery',
    description:
      'Easily locate trusted boutique and home-based tailors right in your neighbourhood.',
    icon: MapPin,
  },
  {
    title: 'Easy Stitching Bookings',
    description:
      'Reserve stitching slots online without endless phone calls or unexpected shop queues.',
    icon: CalendarCheck,
  },
  {
    title: 'Smart Workload Management',
    description:
      'Tailors balance daily capacity seamlessly so every garment receives unhurried attention.',
    icon: Scissors,
  },
  {
    title: 'Realistic Delivery Estimation',
    description:
      'Receive transparent turnaround dates calculated from real-time tailor workload.',
    icon: Clock,
  },
  {
    title: 'Digital Measurement Management',
    description:
      'Save and reuse accurate body measurements for effortless repeat orders anytime.',
    icon: Ruler,
  },
  {
    title: 'Verified Local Craftsmanship',
    description:
      'Connect with skilled artisans dedicated to neat finishing and consistent fit.',
    icon: ShieldCheck,
  },
];

const Home = () => {
  const [backendStatus, setBackendStatus] = useState('Connecting to SEWORA backend...');

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await fetch('/api/health');
        const data = await res.json();
        if (data?.success) {
          setBackendStatus(`${data.message} • ${data.database || 'MongoDB Ready'}`);
        } else {
          setBackendStatus('SEWORA backend responded with an unexpected status.');
        }
      } catch {
        setBackendStatus('Start Express server (port 5000) to view live backend status.');
      }
    };
    checkBackend();
  }, []);

  return (
    <div className="home-page">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section id="home" className="hero-section">
          <div className="container hero-grid">
            <div className="hero-content animate-fade-up">
              <span className="hero-badge">
                <Sparkles size={15} />
                Smart Tailor Booking &amp; Workload Management
              </span>
              <h1 className="hero-title">Your Style, Your Fit, Your Trusted Tailor.</h1>
              <p className="hero-subtitle">
                Discover skilled local tailors, book personalised stitching services and experience
                effortless tailoring with SEWORA.
              </p>
              <p className="hero-tagline">
                &ldquo;Every Stitch Has a Story. Let&apos;s Make Yours Perfect.&rdquo;
              </p>
              <div className="hero-buttons">
                <a href="#services" className="btn btn-primary">
                  Explore Services
                  <ArrowRight size={18} />
                </a>
                <Link to="/register" className="btn btn-outline">
                  Get Started
                </Link>
              </div>
              <div className="hero-stats">
                <div className="hero-stat">
                  <strong>6+</strong>
                  <span>Specialised Services</span>
                </div>
                <div className="hero-stat">
                  <strong>Smart</strong>
                  <span>Workload Scheduling</span>
                </div>
                <div className="hero-stat">
                  <strong>100%</strong>
                  <span>Digital Measurements</span>
                </div>
              </div>
              <div
                style={{
                  marginTop: '14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  background: '#FFFFFF',
                  border: '1px solid rgba(52, 38, 63, 0.12)',
                  fontSize: '0.82rem',
                  color: '#34263F',
                }}
              >
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#16A34A',
                    display: 'inline-block',
                  }}
                />
                <span>{backendStatus}</span>
              </div>
            </div>

            <div className="hero-media animate-fade-up">
              <div className="hero-image-frame">
                <img
                  src="/images/hero-tailor.jpg"
                  alt="Professional tailor working at a sewing machine with fine fabrics"
                />
              </div>
              <div className="hero-floating-card">
                <span className="hero-floating-icon">
                  <CalendarCheck size={20} />
                </span>
                <div>
                  <strong>Realistic Delivery Dates</strong>
                  <span>Backed by live tailor workload</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About SEWORA */}
        <section id="about" className="section section-white">
          <div className="container">
            <div className="about-card">
              <div>
                <span className="section-eyebrow">About SEWORA</span>
                <h2 className="section-title">Making Tailoring Simple and Smarter</h2>
                <p className="section-desc">
                  SEWORA connects customers with local tailoring shops and home-based tailors. It
                  simplifies stitching appointments, manages tailor workloads and helps customers
                  receive realistic delivery estimates.
                </p>
              </div>

              <div className="about-highlights">
                <div className="about-mini-box">
                  <MapPin size={22} />
                  <h4>Local &amp; Home Tailors</h4>
                  <p>Bringing neighbourhood talent and boutique studios onto one platform.</p>
                </div>
                <div className="about-mini-box">
                  <Clock size={22} />
                  <h4>Predictable Timelines</h4>
                  <p>Smart slot planning prevents overbooking and last-minute delays.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Services */}
        <section id="services" className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-eyebrow">Our Services</span>
              <h2 className="section-title">Bespoke Stitching for Every Wardrobe</h2>
              <p className="section-desc">
                From intricate ethnic wear to everyday alterations, explore tailoring crafted to
                your measurements.
              </p>
            </div>

            <div className="services-grid">
              {SERVICES.map((service) => (
                <article key={service.title} className="service-card">
                  <div className="service-image-wrap">
                    <img src={service.image} alt={service.title} loading="lazy" />
                  </div>
                  <div className="service-body">
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="section section-white">
          <div className="container">
            <div className="section-header">
              <span className="section-eyebrow">How It Works</span>
              <h2 className="section-title">Four Effortless Steps to a Perfect Fit</h2>
              <p className="section-desc">
                Designed to make custom stitching as transparent and reliable as modern fashion
                commerce.
              </p>
            </div>

            <div className="steps-grid">
              {STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="step-card">
                    <div className="step-number">{item.step}</div>
                    <div className="step-icon">
                      <Icon size={22} />
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Why Choose SEWORA */}
        <section className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-eyebrow">Why Choose SEWORA?</span>
              <h2 className="section-title">Craftsmanship Meets Smart Technology</h2>
              <p className="section-desc">
                Built for both discerning customers and dedicated tailors who value clarity, fit,
                and time.
              </p>
            </div>

            <div className="features-grid">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="feature-card">
                    <div className="feature-icon">
                      <Icon size={22} />
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Join as a Tailor */}
        <section className="tailor-cta-section">
          <div className="container">
            <div className="tailor-cta-box">
              <div className="tailor-cta-content">
                <span className="section-eyebrow">For Tailoring Professionals</span>
                <h2>Are You a Skilled Tailor?</h2>
                <p>
                  Join SEWORA to manage customer bookings, organise your workload and grow your
                  tailoring business.
                </p>
              </div>
              <Link to="/register?role=tailor" className="btn btn-primary">
                Register Now
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;
