const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'telehealth_secret_key', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user (Patient or Doctor)
// @route   POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, specialization } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({
  name,
  email,
  password,
  role: role === 'doctor' ? 'doctor' : 'patient',
  specialization: role === 'doctor'
    ? specialization || 'General Physician'
    : undefined,
});

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        specialization: user.specialization,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token (Login)
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter both email and password' });
    }

    // .select('+password') is REQUIRED because password has select: false in User model
    const user = await User.findOne({ email }).select('+password');

    if (!user || !user.password) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      specialization: user.specialization,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Seed Default Admin
// @route   POST /api/auth/seed-admin
const seedAdmin = async (req, res) => {
  try {
    const adminExists = await User.findOne({ email: 'admin@telehealth.com' });
    if (adminExists) {
      return res.json({ message: 'Admin already exists' });
    }

    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@telehealth.com',
      password: 'admin123',
      role: 'admin',
      isVerified: true,
    });

    res.status(201).json({ message: 'Default Admin created successfully', email: admin.email });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, seedAdmin };