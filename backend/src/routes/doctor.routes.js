import express from 'express';
import {
    getDoctors,
    getNearbyDoctors,
    getDoctor,
    updateAvailability,
    updateLocation,
    updateDoctorProfile,
    getDoctorStats,
    verifyDoctor
} from '../controllers/doctor.controller.js';
import { protect, authorize, requireVerifiedDoctor } from '../middleware/auth.middleware.js';
import {
    nearbyDoctorsValidation,
    locationValidation,
    objectIdValidation
} from '../middleware/validation.middleware.js';

const router = express.Router();

// Public routes
router.get('/', getDoctors);
router.get('/nearby', nearbyDoctorsValidation, getNearbyDoctors);
router.get('/:id', objectIdValidation('id'), getDoctor);
router.get('/:id/stats', objectIdValidation('id'), getDoctorStats);

// Protected routes (Doctor only)
router.put('/availability', protect, authorize('doctor'), updateAvailability);
router.put('/location', protect, authorize('doctor'), locationValidation, updateLocation);
router.put('/profile', protect, authorize('doctor'), updateDoctorProfile);

// Admin routes
router.put('/:id/verify', protect, authorize('admin'), objectIdValidation('id'), verifyDoctor);

export default router;
