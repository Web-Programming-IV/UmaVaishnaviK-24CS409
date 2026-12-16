import { Link } from 'react-router-dom';
import { Scissors, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="brand-logo">
              <span className="brand-mark">
                <Scissors size={20} strokeWidth={2.2} />
              </span>
              <span className="brand-text">
                <span className="brand-name">SEWORA</span>
                <span className="brand-sub">Smart Tailor Booking</span>
              </span>
            </Link>
            <p className="footer-desc">
              Smart Tailor Booking &amp; Workload Management System connecting customers with
              trusted local tailoring shops and skilled home-based tailors.
            </p>
            <p className="footer-tagline">
              &ldquo;Every Stitch Has a Story. Let&apos;s Make Yours Perfect.&rdquo;
            </p>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul className="footer-list">
              <li>
                <a href="/#home">Home</a>
              </li>
              <li>
                <a href="/#about">About Us</a>
              </li>
              <li>
                <a href="/#how-it-works">How It Works</a>
              </li>
              <li>
                <Link to="/login">Login</Link>
              </li>
              <li>
                <Link to="/register">Register</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Our Services</h4>
            <ul className="footer-list">
              <li>
                <a href="/#services">Blouse Stitching</a>
              </li>
              <li>
                <a href="/#services">Chudithar Stitching</a>
              </li>
              <li>
                <a href="/#services">Salwar Stitching</a>
              </li>
              <li>
                <a href="/#services">Custom Dress Design</a>
              </li>
              <li>
                <a href="/#services">Pant Stitching &amp; Alterations</a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact Us</h4>
            <ul className="footer-list">
              <li className="footer-contact-item">
                <Mail size={16} />
                <span>hello@sewora.in</span>
              </li>
              <li className="footer-contact-item">
                <Phone size={16} />
                <span>+91 98765 43210</span>
              </li>
              <li className="footer-contact-item">
                <MapPin size={16} />
                <span>Chennai, Tamil Nadu, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} SEWORA. All rights reserved.</span>
          <span>Smart Tailor Booking &amp; Workload Management System</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
