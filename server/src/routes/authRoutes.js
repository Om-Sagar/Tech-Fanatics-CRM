import express from 'express';
import { register, login, getCurrentUser, updateProfile, updatePassword, logout } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validateResult, validateEmail, validatePassword } from '../middleware/validator.js';

const router = express.Router();

// Public routes
router.post('/register', [
  validateEmail(),
  validatePassword(),
  validateResult
], register);

router.post('/login', login);

// Protected routes
router.get('/me', protect, getCurrentUser);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, updatePassword);
router.post('/logout', protect, logout);

export default router;
