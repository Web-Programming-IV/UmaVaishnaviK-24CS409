import mongoose from 'mongoose';
import TailorProfile from '../models/TailorProfile.js';
import Service from '../models/Service.js';
import User from '../models/User.js';

// @desc    Create a tailor profile
// @route   POST /api/tailors
// @access  Public (CRUD demonstration in EXP 2)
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

// @desc    Retrieve all tailors with optional search/filter
// @route   GET /api/tailors
// @access  Public
export const getTailors = async (req, res, next) => {
  try {
    const { location, tailorType, service, search } = req.query;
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
      .sort({ createdAt: -1 });

    if (search) {
      const q = search.toLowerCase();
      tailors = tailors.filter(
        (t) =>
          (t.shopName && t.shopName.toLowerCase().includes(q)) ||
          (t.location && t.location.toLowerCase().includes(q)) ||
          (t.user?.fullName && t.user.fullName.toLowerCase().includes(q))
      );
    }

    res.status(200).json({
      success: true,
      count: tailors.length,
      data: tailors,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Retrieve a single tailor by ID
// @route   GET /api/tailors/:id
// @access  Public
export const getTailorById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid tailor ID format');
    }

    const tailor = await TailorProfile.findById(id).populate(
      'user',
      'fullName email mobile role'
    );

    if (!tailor) {
      res.status(404);
      throw new Error('Tailor profile not found');
    }

    const services = await Service.find({ tailor: tailor._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: tailor,
      services,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a tailor profile
// @route   PUT /api/tailors/:id
// @access  Public (protected in EXP 4)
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
// @access  Public (protected in EXP 4)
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
