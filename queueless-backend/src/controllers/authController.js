const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const User = require('../models/User');
const { generateToken, cookieOptions } = require('../utils/token');

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role === 'business_owner' ? 'business_owner' : 'user', // never allow self-assigning admin
    authProvider: 'local',
  });

  const token = generateToken(user._id, user.role);
  res.cookie('token', token, cookieOptions());

  res.status(201).json(new ApiResponse(201, { user: user.toSafeObject(), token }, 'Registered successfully'));
});

// @desc    Login with email/password
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || user.authProvider !== 'local') {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user._id, user.role);
  res.cookie('token', token, cookieOptions());

  res.status(200).json(new ApiResponse(200, { user: user.toSafeObject(), token }, 'Logged in successfully'));
});

// @desc    Get currently authenticated user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, { user: req.user.toSafeObject() }));
});

// @desc    Logout (clears cookie)
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token');
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

// @desc    Google OAuth callback - issues JWT and redirects to frontend
// @route   GET /api/auth/google/callback
// @access  Public (via passport)
const googleCallback = asyncHandler(async (req, res) => {
  const user = req.user; // attached by passport GoogleStrategy
  const token = generateToken(user._id, user.role);
  res.cookie('token', token, cookieOptions());

  const redirectUrl = `${process.env.CLIENT_URL}/auth/callback?token=${token}`;
  res.redirect(redirectUrl);
});

module.exports = { register, login, getMe, logout, googleCallback };
