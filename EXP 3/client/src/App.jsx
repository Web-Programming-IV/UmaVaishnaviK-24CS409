import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ExploreTailors from './pages/ExploreTailors';
import TailorDetails from './pages/TailorDetails';
import BookService from './pages/BookService';
import CustomerDashboard from './pages/CustomerDashboard';
import TailorDashboard from './pages/TailorDashboard';
import OrderTracking from './pages/OrderTracking';
import MeasurementPassport from './pages/MeasurementPassport';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/tailors" element={<ExploreTailors />} />
        <Route path="/tailors/:id" element={<TailorDetails />} />
        <Route path="/book" element={<BookService />} />
        <Route path="/customer/dashboard" element={<CustomerDashboard />} />
        <Route path="/tailor/dashboard" element={<TailorDashboard />} />
        <Route path="/orders/:id" element={<OrderTracking />} />
        <Route path="/measurements" element={<MeasurementPassport />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
