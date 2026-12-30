import mongoose from 'mongoose';
import Booking, { ORDER_STATUSES } from '../models/Booking.js';
import TailorProfile from '../models/TailorProfile.js';
import User from '../models/User.js';
import { computeWorkloadSummary } from './tailorController.js';

// @desc    Create a stitching booking
// @route   POST /api/bookings
// @access  Public (protected in EXP 4)
export const createBooking = async (req, res, next) => {
  try {
    const {
      customer,
      tailor,
      service,
      garmentType,
      designImage,
      fabricType,
      measurementReference,
      instructions,
      bookingDate,
      expectedDeliveryDate,
      estimatedHours,
      amount,
      status,
    } = req.body;

    if (!customer || !mongoose.isValidObjectId(customer)) {
      res.status(400);
      throw new Error('A valid Customer ID is required');
    }
    if (!tailor || !mongoose.isValidObjectId(tailor)) {
      res.status(400);
      throw new Error('A valid Tailor ID is required');
    }

    const [customerUser, tailorProfile] = await Promise.all([
      User.findById(customer),
      TailorProfile.findById(tailor),
    ]);

    if (!customerUser) {
      res.status(404);
      throw new Error('Customer not found');
    }
    if (!tailorProfile) {
      res.status(404);
      throw new Error('Tailor profile not found');
    }

    const requestedHours = Number(estimatedHours) || 3;
    const workload = await computeWorkloadSummary(tailorProfile, requestedHours);
    const earliestAllowed = new Date(workload.suggestedDeliveryDate);
    const chosenDate = expectedDeliveryDate ? new Date(expectedDeliveryDate) : earliestAllowed;

    if (chosenDate < earliestAllowed) {
      res.status(400);
      throw new Error(
        `Tailor capacity is full before ${workload.suggestedDeliveryDate}. Please choose ${workload.suggestedDeliveryDate} or later.`
      );
    }

    const booking = await Booking.create({
      customer,
      tailor,
      service: service && mongoose.isValidObjectId(service) ? service : undefined,
      garmentType,
      designImage,
      fabricType,
      measurementReference,
      instructions,
      bookingDate: bookingDate || Date.now(),
      expectedDeliveryDate,
      estimatedHours,
      amount,
      status: status && ORDER_STATUSES.includes(status) ? status : 'Pending',
    });

    const populated = await Booking.findById(booking._id)
      .populate('customer', 'fullName email mobile')
      .populate('tailor', 'shopName tailorType location');

    const io = req.app.get('io');
    if (io) {
      io.emit('booking:new', {
        booking: populated,
        notification: `New ${populated.garmentType} booking from ${populated.customer?.fullName || 'a customer'}!`,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Retrieve bookings
// @route   GET /api/bookings
// @access  Public (scoped in EXP 4)
export const getBookings = async (req, res, next) => {
  try {
    const { customerId, tailorId, status } = req.query;
    const filter = {};

    if (customerId) {
      if (!mongoose.isValidObjectId(customerId)) {
        res.status(400);
        throw new Error('Invalid customer ID format');
      }
      filter.customer = customerId;
    }

    if (tailorId) {
      if (!mongoose.isValidObjectId(tailorId)) {
        res.status(400);
        throw new Error('Invalid tailor ID format');
      }
      filter.tailor = tailorId;
    }

    if (status) {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate('customer', 'fullName email mobile')
      .populate({
        path: 'tailor',
        select: 'shopName tailorType location user',
        populate: { path: 'user', select: 'fullName' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Retrieve a single booking
// @route   GET /api/bookings/:id
// @access  Public
export const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid booking ID format');
    }

    const booking = await Booking.findById(id)
      .populate('customer', 'fullName email mobile')
      .populate('tailor', 'shopName tailorType location');

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a booking (status, delivery date, instructions, etc.)
// @route   PUT /api/bookings/:id
// @access  Public (protected in EXP 4)
export const updateBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid booking ID format');
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const allowedFields = [
      'garmentType',
      'designImage',
      'fabricType',
      'measurementReference',
      'instructions',
      'expectedDeliveryDate',
      'estimatedHours',
      'amount',
      'status',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        booking[field] = req.body[field];
      }
    });

    const updated = await booking.save();
    const populated = await Booking.findById(updated._id)
      .populate('customer', 'fullName email mobile')
      .populate('tailor', 'shopName tailorType location');

    const io = req.app.get('io');
    if (io) {
      io.emit('booking:statusUpdated', {
        booking: populated,
        notification: `Order ${populated.bookingId || ''} status updated to "${populated.status}".`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Booking updated successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a booking
// @route   DELETE /api/bookings/:id
// @access  Public (protected in EXP 4)
export const deleteBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid booking ID format');
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    await booking.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Booking deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
