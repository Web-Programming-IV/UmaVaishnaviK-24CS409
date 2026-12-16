import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import TailorProfile from '../models/TailorProfile.js';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const MOBILE_REGEX = /^[0-9]{10}$/;

const generateToken = (id, role, rememberMe = false) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: rememberMe ? '30d' : '1d',
  });

// @desc    Register a new customer or tailor
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const {
      role,
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
      address,
      city,
      pincode,
      shopName,
      tailorType,
      location,
      yearsOfExperience,
      servicesOffered,
    } = req.body;

    if (!role || !['customer', 'tailor'].includes(role)) {
      res.status(400);
      throw new Error('Please select a valid account type (customer or tailor)');
    }

    if (!fullName || !email || !mobile || !password) {
      res.status(400);
      throw new Error('Please fill in all required fields');
    }

    if (!EMAIL_REGEX.test(email)) {
      res.status(400);
      throw new Error('Please enter a valid email address');
    }

    if (!MOBILE_REGEX.test(mobile.trim())) {
      res.status(400);
      throw new Error('Please enter a valid 10-digit mobile number');
    }

    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long');
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      res.status(400);
      throw new Error('Passwords do not match');
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      res.status(409);
      throw new Error('An account with this email address already exists');
    }

    if (role === 'customer') {
      if (!address || !city || !pincode) {
        res.status(400);
        throw new Error('Address, city, and pincode are required for customer registration');
      }
    }

    if (role === 'tailor') {
      if (
        !tailorType ||
        !['Home-based', 'Shop-based'].includes(tailorType) ||
        !location ||
        yearsOfExperience === undefined ||
        yearsOfExperience === '' ||
        !Array.isArray(servicesOffered) ||
        servicesOffered.length === 0
      ) {
        res.status(400);
        throw new Error(
          'Tailor type, location, years of experience, and at least one service are required'
        );
      }
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      mobile: mobile.trim(),
      password,
      role,
      address: role === 'customer' ? address.trim() : '',
      city: role === 'customer' ? city.trim() : '',
      pincode: role === 'customer' ? pincode.trim() : '',
    });

    let tailorProfile = null;
    if (role === 'tailor') {
      try {
        tailorProfile = await TailorProfile.create({
          user: user._id,
          shopName: shopName ? shopName.trim() : '',
          tailorType,
          location: location.trim(),
          yearsOfExperience: Number(yearsOfExperience),
          servicesOffered,
        });
      } catch (profileError) {
        await User.findByIdAndDelete(user._id);
        res.status(400);
        throw profileError;
      }
    }

    res.status(201).json({
      success: true,
      message:
        role === 'tailor'
          ? 'Tailor account created successfully! Please sign in.'
          : 'Customer account created successfully! Please sign in.',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        ...(role === 'customer'
          ? { address: user.address, city: user.city, pincode: user.pincode }
          : { tailorProfile }),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Please enter both email address and password');
    }

    if (!EMAIL_REGEX.test(email)) {
      res.status(400);
      throw new Error('Please enter a valid email address');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email address or password');
    }

    let tailorProfile = null;
    if (user.role === 'tailor') {
      tailorProfile = await TailorProfile.findOne({ user: user._id });
    }

    const token = generateToken(user._id, user.role, Boolean(rememberMe));

    res.status(200).json({
      success: true,
      message: 'Welcome back! Login successful.',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        address: user.address,
        city: user.city,
        pincode: user.pincode,
        tailorProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged-in user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    let tailorProfile = null;
    if (req.user.role === 'tailor') {
      tailorProfile = await TailorProfile.findOne({ user: req.user._id });
    }

    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        fullName: req.user.fullName,
        email: req.user.email,
        mobile: req.user.mobile,
        role: req.user.role,
        address: req.user.address,
        city: req.user.city,
        pincode: req.user.pincode,
        tailorProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};
