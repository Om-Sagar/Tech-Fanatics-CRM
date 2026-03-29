import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Dealer from '../models/Dealer.js';
import { successResponse, errorResponse, validationErrorResponse } from '../utils/response.js';
import { validateResult, validateEmail, validatePassword, validateName, validatePhone } from '../middleware/validator.js';

/**
 * Register a new user
 */
export const register = async (req, res) => {
  try {
    const { username, email, password, name, phone, role, dealerId } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return errorResponse(res, 400, 'User with this email or username already exists');
    }

    // Create user
    const user = new User({
      username,
      email,
      password,
      name,
      phone,
      role,
      dealerId: role === 'dealer' ? dealerId : undefined
    });

    await user.save();

    // If dealer, update dealer with user ID
    if (role === 'dealer' && dealerId) {
      await Dealer.findByIdAndUpdate(dealerId, { userId: user._id });
    }

    // Generate token
    const token = generateToken(user._id);

    successResponse(res, 201, 'User registered successfully', {
      user: user.getPublicProfile(),
      token
    });
  } catch (error) {
    console.error('Register error:', error);
    errorResponse(res, 500, 'Registration failed', error.message);
  }
};

/**
 * Login user
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return validationErrorResponse(res, [
        { field: 'email', message: 'Email is required' },
        { field: 'password', message: 'Password is required' }
      ]);
    }

    // Find user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return errorResponse(res, 401, 'Invalid credentials');
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 401, 'Invalid credentials');
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    successResponse(res, 200, 'Login successful', {
      user: user.getPublicProfile(),
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    errorResponse(res, 500, 'Login failed', error.message);
  }
};

/**
 * Get current user profile
 */
export const getCurrentUser = async (req, res) => {
  try {
    successResponse(res, 200, 'Profile fetched successfully', {
      user: req.user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    errorResponse(res, 500, 'Failed to fetch profile', error.message);
  }
};

/**
 * Update user profile
 */
export const updateProfile = async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;

    let user = await User.findById(req.user.id);

    // Update fields
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (avatar) user.avatar = avatar;

    await user.save();

    successResponse(res, 200, 'Profile updated successfully', {
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('Update profile error:', error);
    errorResponse(res, 500, 'Failed to update profile', error.message);
  }
};

/**
 * Update password
 */
export const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Validate input
    if (!currentPassword || !newPassword) {
      return validationErrorResponse(res, [
        { field: 'currentPassword', message: 'Current password is required' },
        { field: 'newPassword', message: 'New password is required' }
      ]);
    }

    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return errorResponse(res, 401, 'Current password is incorrect');
    }

    // Update password
    user.password = newPassword;
    await user.save();

    successResponse(res, 200, 'Password updated successfully');
  } catch (error) {
    console.error('Update password error:', error);
    errorResponse(res, 500, 'Failed to update password', error.message);
  }
};

/**
 * Generate JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

/**
 * Logout user (invalidate token)
 */
export const logout = async (req, res) => {
  try {
    // In production, add token to blacklist
    successResponse(res, 200, 'Logged out successfully');
  } catch (error) {
    console.error('Logout error:', error);
    errorResponse(res, 500, 'Logout failed', error.message);
  }
};

export default {
  register,
  login,
  getCurrentUser,
  updateProfile,
  updatePassword,
  logout
};
