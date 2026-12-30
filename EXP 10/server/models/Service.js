import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    tailor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TailorProfile',
      required: [true, 'Tailor ID is required'],
    },
    serviceName: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
    },
    garmentType: {
      type: String,
      required: [true, 'Garment type is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    estimatedStitchingHours: {
      type: Number,
      required: [true, 'Estimated stitching hours are required'],
      min: [0.5, 'Estimated stitching hours must be at least 0.5'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Service = mongoose.model('Service', serviceSchema);

export default Service;
