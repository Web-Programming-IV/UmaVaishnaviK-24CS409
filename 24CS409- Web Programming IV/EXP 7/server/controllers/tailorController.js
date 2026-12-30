import mongoose from 'mongoose';
import TailorProfile from '../models/TailorProfile.js';
import Service from '../models/Service.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';

export const computeWorkloadSummary = async (tailor, extraHours = 2) => {
  const activeBookings = await Booking.find({
    tailor: tailor._id,
    status: { $nin: ['Delivered', 'Rejected'] },
  }).select('estimatedHours expectedDeliveryDate');

  const activeWorkloadHours = activeBookings.reduce(
    (sum, b) => sum + (Number(b.estimatedHours) || 0),
    0
  );

  const dailyCapacity = Math.max(1, Number(tailor.dailyCapacity) || 8);
  const bufferHours = Math.max(0, Number(tailor.bufferHours) || 2);
  const effectiveDaily = Math.max(1, dailyCapacity - bufferHours);

  const totalRequiredHours = activeWorkloadHours + Number(extraHours || 0);
  const estimatedDays = Math.max(1, Math.ceil(totalRequiredHours / effectiveDaily));

  const suggestedDate = new Date();
  suggestedDate.setDate(suggestedDate.getDate() + estimatedDays);

  const remainingCapacityToday = Math.max(
    0,
    effectiveDaily - (activeWorkloadHours % effectiveDaily || 0)
  );

  return {
    dailyCapacity,
    bufferHours,
    effectiveDailyCapacity: effectiveDaily,
    activeBookingsCount: activeBookings.length,
    activeWorkloadHours,
    remainingCapacityToday,
    estimatedDays,
    suggestedDeliveryDate: suggestedDate.toISOString().split('T')[0],
  };
};

// @desc    Create a tailor profile
// @route   POST /api/tailors
// @access  Public
export const createTailor = async (req, res, next) => {
  try {
    const {
      user,
      shopName,
      tailorType,
      location,
      yearsOfExperience,
      servicesOffered,
      workingHours,
      dailyCapacity,
      bufferHours,
      profileImage,
    } = req.body;

    if (!user || !mongoose.isValidObjectId(user)) {
      res.status(400);
      throw new Error('A valid User ID is required');
    }

    const userExists = await User.findById(user);
    if (!userExists) {
      res.status(404);
      throw new Error('User not found');
    }

    const existingProfile = await TailorProfile.findOne({ user });
    if (existingProfile) {
      res.status(409);
      throw new Error('Tailor profile already exists for this user');
    }

    const tailor = await TailorProfile.create({
      user,
      shopName: shopName || '',
      tailorType,
      location,
      yearsOfExperience,
      servicesOffered,
      workingHours,
      dailyCapacity,
      bufferHours,
      profileImage,
    });

    const populated = await TailorProfile.findById(tailor._id).populate(
      'user',
      'fullName email mobile role'
    );

    res.status(201).json({
      success: true,
      message: 'Tailor profile created successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Retrieve all tailors with services, pricing, and workload availability
// @route   GET /api/tailors
// @access  Public
export const getTailors = async (req, res, next) => {
  try {
    const { location, tailorType, service, search, maxPrice, sortBy } = req.query;
    const filter = {};

    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }
    if (tailorType) {
      filter.tailorType = tailorType;
    }
    if (service) {
      filter.servicesOffered = service;
    }

    let tailors = await TailorProfile.find(filter)
      .populate('user', 'fullName email mobile role')
      .sort({ createdAt: -1 })
      .lean();

    if (search) {
      const q = search.toLowerCase();
      tailors = tailors.filter(
        (t) =>
          (t.shopName && t.shopName.toLowerCase().includes(q)) ||
          (t.location && t.location.toLowerCase().includes(q)) ||
          (t.user?.fullName && t.user.fullName.toLowerCase().includes(q))
      );
    }

    const enriched = await Promise.all(
      tailors.map(async (tailor) => {
        const services = await Service.find({ tailor: tailor._id }).lean();
        const prices = services.map((s) => s.price);
        const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
        const workload = await computeWorkloadSummary(tailor, 3);
        return {
          ...tailor,
          services,
          minPrice,
          workload,
        };
      })
    );

    let result = enriched;
    if (maxPrice !== undefined && maxPrice !== '') {
      const cap = Number(maxPrice);
      if (!Number.isNaN(cap)) {
        result = result.filter((t) => t.minPrice === 0 || t.minPrice <= cap);
      }
    }

    if (sortBy === 'price_asc') {
      result.sort((a, b) => a.minPrice - b.minPrice);
    } else if (sortBy === 'availability') {
      result.sort((a, b) => a.workload.estimatedDays - b.workload.estimatedDays);
    }

    res.status(200).json({
      success: true,
      count: result.length,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Retrieve a single tailor by ID with services & workload
// @route   GET /api/tailors/:id
// @access  Public
export const getTailorById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid tailor ID format');
    }

    const tailor = await TailorProfile.findById(id)
      .populate('user', 'fullName email mobile role')
      .lean();

    if (!tailor) {
      res.status(404);
      throw new Error('Tailor profile not found');
    }

    const [services, workload] = await Promise.all([
      Service.find({ tailor: tailor._id }).sort({ createdAt: -1 }).lean(),
      computeWorkloadSummary(tailor, 3),
    ]);

    res.status(200).json({
      success: true,
      data: { ...tailor, services, workload },
      services,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get workload-based delivery availability for a tailor
// @route   GET /api/tailors/:id/availability
// @access  Public
export const getTailorAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid tailor ID format');
    }

    const tailor = await TailorProfile.findById(id).lean();
    if (!tailor) {
      res.status(404);
      throw new Error('Tailor profile not found');
    }

    const hours = Number(req.query.hours) || 3;
    const workload = await computeWorkloadSummary(tailor, hours);

    res.status(200).json({
      success: true,
      data: workload,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a tailor profile
// @route   PUT /api/tailors/:id
// @access  Public
export const updateTailor = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid tailor ID format');
    }

    const tailor = await TailorProfile.findById(id);
    if (!tailor) {
      res.status(404);
      throw new Error('Tailor profile not found');
    }

    const allowedFields = [
      'shopName',
      'tailorType',
      'location',
      'yearsOfExperience',
      'servicesOffered',
      'workingHours',
      'dailyCapacity',
      'bufferHours',
      'profileImage',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        tailor[field] = req.body[field];
      }
    });

    const updated = await tailor.save();
    const populated = await TailorProfile.findById(updated._id).populate(
      'user',
      'fullName email mobile role'
    );

    res.status(200).json({
      success: true,
      message: 'Tailor profile updated successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a tailor profile
// @route   DELETE /api/tailors/:id
// @access  Public
export const deleteTailor = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid tailor ID format');
    }

    const tailor = await TailorProfile.findById(id);
    if (!tailor) {
      res.status(404);
      throw new Error('Tailor profile not found');
    }

    await Service.deleteMany({ tailor: tailor._id });
    await tailor.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Tailor profile deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
