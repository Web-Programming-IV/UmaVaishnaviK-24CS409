import mongoose from 'mongoose';

export const ORDER_STATUSES = [
  'Pending',
  'Booking Confirmed',
  'Measurement Verified',
  'Fabric Cutting',
  'Stitching in Progress',
  'Trial / Finishing',
  'Ready for Pickup',
  'Delivered',
  'Rejected',
];

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      default: () => `SEW-${Math.floor(100000 + Math.random() * 900000)}`,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer ID is required'],
    },
    tailor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TailorProfile',
      required: [true, 'Tailor ID is required'],
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
    },
    garmentType: {
      type: String,
      required: [true, 'Garment type is required'],
      trim: true,
    },
    designImage: {
      type: String,
      trim: true,
      default: '',
    },
    fabricType: {
      type: String,
      trim: true,
      default: '',
    },
    measurementReference: {
      type: String,
      trim: true,
      default: '',
    },
    instructions: {
      type: String,
      trim: true,
      default: '',
    },
    bookingDate: {
      type: Date,
      default: Date.now,
    },
    expectedDeliveryDate: {
      type: Date,
      required: [true, 'Expected delivery date is required'],
    },
    estimatedHours: {
      type: Number,
      required: [true, 'Estimated stitching hours are required'],
      min: [0.5, 'Estimated hours must be at least 0.5'],
    },
    amount: {
      type: Number,
      required: [true, 'Booking amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
