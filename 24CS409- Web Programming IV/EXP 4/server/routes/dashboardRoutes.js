import express from 'express';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import Booking from '../models/Booking.js';
import TailorProfile from '../models/TailorProfile.js';
import { computeWorkloadSummary } from '../controllers/tailorController.js';

const router = express.Router();

// @desc    Protected Customer Dashboard summary
// @route   GET /api/customer/dashboard
// @access  Private (Customer only)
router.get('/customer/dashboard', protect, authorizeRoles('customer'), async (req, res, next) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate('tailor', 'shopName tailorType location')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        fullName: req.user.fullName,
        email: req.user.email,
        role: req.user.role,
      },
      stats: {
        totalBookings: bookings.length,
        activeOrders: bookings.filter((b) => !['Delivered', 'Rejected'].includes(b.status)).length,
        completedOrders: bookings.filter((b) => b.status === 'Delivered').length,
      },
      bookings,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Protected Tailor Dashboard summary
// @route   GET /api/tailor/dashboard
// @access  Private (Tailor only)
router.get('/tailor/dashboard', protect, authorizeRoles('tailor'), async (req, res, next) => {
  try {
    const tailorProfile = await TailorProfile.findOne({ user: req.user._id });
    if (!tailorProfile) {
      res.status(404);
      throw new Error('Tailor profile not found');
    }

    const [bookings, workload] = await Promise.all([
      Booking.find({ tailor: tailorProfile._id })
        .populate('customer', 'fullName email mobile')
        .sort({ createdAt: -1 }),
      computeWorkloadSummary(tailorProfile, 2),
    ]);

    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        fullName: req.user.fullName,
        email: req.user.email,
        role: req.user.role,
        tailorProfile,
      },
      workload,
      stats: {
        totalBookings: bookings.length,
        pendingRequests: bookings.filter((b) => b.status === 'Pending').length,
        activeOrders: bookings.filter(
          (b) => !['Pending', 'Delivered', 'Rejected'].includes(b.status)
        ).length,
        completedOrders: bookings.filter((b) => b.status === 'Delivered').length,
      },
      bookings,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
