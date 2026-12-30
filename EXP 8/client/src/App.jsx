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
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/tailors" element={<ExploreTailors />} />
        <Route path="/tailors/:id" element={<TailorDetails />} />
        <Route
          path="/book"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <BookService />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tailor/dashboard"
          element={
            <ProtectedRoute allowedRoles={['tailor']}>
              <TailorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute allowedRoles={['customer', 'tailor']}>
              <OrderTracking />
            </ProtectedRoute>
          }
        />
        <Route
          path="/measurements"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <MeasurementPassport />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
