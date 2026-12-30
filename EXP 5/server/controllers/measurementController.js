import mongoose from 'mongoose';
import Measurement from '../models/Measurement.js';

// @desc    Create a saved measurement profile
// @route   POST /api/measurements
// @access  Private (Customer)
export const createMeasurement = async (req, res, next) => {
  try {
    const { label, garmentCategory, measurements, notes } = req.body;

    if (!label || !garmentCategory || !measurements) {
      res.status(400);
      throw new Error('Label, garment category, and measurements are required');
    }

    const entries = Object.entries(measurements).filter(
      ([, v]) => v !== '' && v !== null && v !== undefined
    );
    if (entries.length === 0) {
      res.status(400);
      throw new Error('Please enter at least one measurement value');
    }

    for (const [key, val] of entries) {
      if (Number(val) <= 0 || Number.isNaN(Number(val))) {
        res.status(400);
        throw new Error(`Measurement "${key}" must be a positive number`);
      }
    }

    const cleanMeasurements = Object.fromEntries(
      entries.map(([k, v]) => [k, Number(v)])
    );

    const doc = await Measurement.create({
      customer: req.user._id,
      label: label.trim(),
      garmentCategory,
      measurements: cleanMeasurements,
      notes: notes ? notes.trim() : '',
    });

    res.status(201).json({
      success: true,
      message: 'Measurement profile saved successfully',
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all saved measurements for the authenticated customer
// @route   GET /api/measurements
// @access  Private (Customer)
export const getMyMeasurements = async (req, res, next) => {
  try {
    const list = await Measurement.find({ customer: req.user._id }).sort({
      updatedAt: -1,
    });

    res.status(200).json({
      success: true,
      count: list.length,
      data: list,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a saved measurement profile
// @route   PUT /api/measurements/:id
// @access  Private (Customer)
export const updateMeasurement = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid measurement ID format');
    }

    const doc = await Measurement.findById(id);
    if (!doc) {
      res.status(404);
      throw new Error('Measurement profile not found');
    }

    if (doc.customer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this measurement profile');
    }

    const { label, garmentCategory, measurements, notes } = req.body;
    if (label !== undefined) doc.label = label.trim();
    if (garmentCategory !== undefined) doc.garmentCategory = garmentCategory;
    if (notes !== undefined) doc.notes = notes.trim();
    if (measurements !== undefined) {
      const entries = Object.entries(measurements).filter(
        ([, v]) => v !== '' && v !== null && v !== undefined
      );
      for (const [key, val] of entries) {
        if (Number(val) <= 0 || Number.isNaN(Number(val))) {
          res.status(400);
          throw new Error(`Measurement "${key}" must be a positive number`);
        }
      }
      doc.measurements = Object.fromEntries(
        entries.map(([k, v]) => [k, Number(v)])
      );
    }

    const updated = await doc.save();
    res.status(200).json({
      success: true,
      message: 'Measurement profile updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a saved measurement profile
// @route   DELETE /api/measurements/:id
// @access  Private (Customer)
export const deleteMeasurement = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid measurement ID format');
    }

    const doc = await Measurement.findById(id);
    if (!doc) {
      res.status(404);
      throw new Error('Measurement profile not found');
    }

    if (doc.customer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this measurement profile');
    }

    await doc.deleteOne();
    res.status(200).json({
      success: true,
      message: 'Measurement profile deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
