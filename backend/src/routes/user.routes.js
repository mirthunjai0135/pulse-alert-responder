import express from 'express';
import {
    getProfile,
    updateProfile,
    updateNotificationSettings,
    deactivateAccount,
    getAllUsers
} from '../controllers/user.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// Protected routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/notifications', protect, updateNotificationSettings);
router.delete('/account', protect, deactivateAccount);

// Admin routes
router.get('/', protect, authorize('admin'), getAllUsers);

export default router;
