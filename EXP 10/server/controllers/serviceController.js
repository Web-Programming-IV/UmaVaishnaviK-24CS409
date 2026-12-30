import mongoose from 'mongoose';
import Service from '../models/Service.js';
import TailorProfile from '../models/TailorProfile.js';

// @desc    Add a tailoring service
// @route   POST /api/services
// @access  Public (protected in EXP 4)
export const createService = async (req, res, next) => {
  try {
    const {
      tailor,
      serviceName,
      garmentType,
      price,
      estimatedStitchingHours,
      description,
    } = req.body;

    if (!tailor || !mongoose.isValidObjectId(tailor)) {
      res.status(400);
      throw new Error('A valid Tailor ID is required');
    }

    const tailorExists = await TailorProfile.findById(tailor);
    if (!tailorExists) {
      res.status(404);
      throw new Error('Tailor profile not found');
    }

    const service = await Service.create({
      tailor,
      serviceName,
      garmentType,
      price,
      estimatedStitchingHours,
      description,
    });

    const populated = await Service.findById(service._id).populate(
      'tailor',
      'shopName tailorType location'
    );

    res.status(201).json({
      success: true,
      message: 'Tailoring service created successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Retrieve all tailoring services
// @route   GET /api/services
// @access  Public
export const getServices = async (req, res, next) => {
  try {
    const { tailorId, garmentType } = req.query;
    const filter = {};

    if (tailorId) {
      if (!mongoose.isValidObjectId(tailorId)) {
        res.status(400);
        throw new Error('Invalid tailor ID format');
      }
      filter.tailor = tailorId;
    }

    if (garmentType) {
      filter.garmentType = { $regex: garmentType, $options: 'i' };
    }

    const services = await Service.find(filter)
      .populate({
        path: 'tailor',
        select: 'shopName tailorType location yearsOfExperience dailyCapacity bufferHours user',
        populate: { path: 'user', select: 'fullName' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Retrieve a single service
// @route   GET /api/services/:id
// @access  Public
export const getServiceById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid service ID format');
    }

    const service = await Service.findById(id).populate(
      'tailor',
      'shopName tailorType location'
    );

    if (!service) {
      res.status(404);
      throw new Error('Service not found');
    }

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a tailoring service
// @route   PUT /api/services/:id
// @access  Public (protected in EXP 4)
export const updateService = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid service ID format');
    }

    const service = await Service.findById(id);
    if (!service) {
      res.status(404);
      throw new Error('Service not found');
    }

    const allowedFields = [
      'serviceName',
      'garmentType',
      'price',
      'estimatedStitchingHours',
      'description',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        service[field] = req.body[field];
      }
    });

    const updated = await service.save();

    res.status(200).json({
      success: true,
      message: 'Service updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a tailoring service
// @route   DELETE /api/services/:id
// @access  Public (protected in EXP 4)
export const deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid service ID format');
    }

    const service = await Service.findById(id);
    if (!service) {
      res.status(404);
      throw new Error('Service not found');
    }

    await service.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Service deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
