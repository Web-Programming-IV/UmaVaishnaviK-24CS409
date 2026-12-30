import mongoose from 'mongoose';

const SERVICE_OPTIONS = [
  'Blouse',
  'Chudithar',
  'Salwar',
  'Custom Dress',
  'Pants',
  'Alterations',
];

const tailorProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    shopName: {
      type: String,
      trim: true,
      default: '',
    },
    tailorType: {
      type: String,
      enum: ['Home-based', 'Shop-based'],
      required: [true, 'Tailor type is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    yearsOfExperience: {
      type: Number,
      required: [true, 'Years of experience is required'],
      min: [0, 'Years of experience cannot be negative'],
    },
    servicesOffered: {
      type: [String],
      enum: SERVICE_OPTIONS,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Please select at least one service offered',
      },
    },
    workingHours: {
      type: String,
      trim: true,
      default: '09:00 AM - 07:00 PM',
    },
    dailyCapacity: {
      type: Number,
      default: 8,
      min: [1, 'Daily capacity must be at least 1 hour'],
    },
    bufferHours: {
      type: Number,
      default: 2,
      min: [0, 'Buffer hours cannot be negative'],
    },
    profileImage: {
      type: String,
      trim: true,
      default: '/images/hero-tailor.jpg',
    },
  },
  {
    timestamps: true,
  }
);

const TailorProfile = mongoose.model('TailorProfile', tailorProfileSchema);

export default TailorProfile;
