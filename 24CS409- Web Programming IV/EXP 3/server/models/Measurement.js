import mongoose from 'mongoose';

const measurementSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer ID is required'],
    },
    label: {
      type: String,
      required: [true, 'Measurement profile name is required'],
      trim: true,
    },
    garmentCategory: {
      type: String,
      enum: ['Blouse', 'Chudithar', 'Salwar', 'Custom Dress', 'Pants'],
      required: [true, 'Garment category is required'],
    },
    measurements: {
      shoulder: { type: Number, min: 0 },
      bust: { type: Number, min: 0 },
      waist: { type: Number, min: 0 },
      hip: { type: Number, min: 0 },
      sleeveLength: { type: Number, min: 0 },
      blouseLength: { type: Number, min: 0 },
      topLength: { type: Number, min: 0 },
      pantLength: { type: Number, min: 0 },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Measurement = mongoose.model('Measurement', measurementSchema);

export default Measurement;
