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

// @desc    Retrieve bookings with search, filter, sort & pagination
// @route   GET /api/bookings
// @access  Public (scoped in EXP 4)
export const getBookings = async (req, res, next) => {
  try {
    const {
      customerId,
      tailorId,
      status,
      garmentType,
      search,
      sortBy = 'createdAt',
      order = 'desc',
      page,
      limit,
    } = req.query;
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

    if (garmentType) {
      filter.garmentType = { $regex: garmentType, $options: 'i' };
    }

    if (search) {
      filter.$or = [
        { bookingId: { $regex: search, $options: 'i' } },
        { garmentType: { $regex: search, $options: 'i' } },
        { fabricType: { $regex: search, $options: 'i' } },
        { instructions: { $regex: search, $options: 'i' } },
      ];
    }

    const allowedSortFields = ['createdAt', 'bookingDate', 'expectedDeliveryDate', 'amount'];
    const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortDir = order === 'asc' ? 1 : -1;

    let query = Booking.find(filter)
      .populate('customer', 'fullName email mobile')
      .populate({
        path: 'tailor',
        select: 'shopName tailorType location user',
        populate: { path: 'user', select: 'fullName' },
      })
      .sort({ [safeSortBy]: sortDir });

    const total = await Booking.countDocuments(filter);
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = limit ? Math.max(parseInt(limit, 10) || 10, 1) : 0;

    if (limitNum > 0) {
      query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
    }

    const bookings = await query;

    res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      pagination: limitNum
        ? {
            total,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(total / limitNum),
          }
        : undefined,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Booking statistics using MongoDB aggregation
// @route   GET /api/bookings/stats/summary
// @access  Public
export const getBookingStats = async (req, res, next) => {
  try {
    const match = {};
    if (req.query.tailorId && mongoose.isValidObjectId(req.query.tailorId)) {
      match.tailor = new mongoose.Types.ObjectId(req.query.tailorId);
    }

    const [totals, byStatus] = await Promise.all([
      Booking.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            totalBookings: { $sum: 1 },
            totalRevenue: { $sum: '$amount' },
            totalHours: { $sum: '$estimatedHours' },
          },
        },
      ]),
      Booking.aggregate([
        { $match: match },
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalBookings: totals[0]?.totalBookings || 0,
        totalRevenue: totals[0]?.totalRevenue || 0,
        totalHours: totals[0]?.totalHours || 0,
        byStatus: byStatus.map((item) => ({ status: item._id, count: item.count })),
      },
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
