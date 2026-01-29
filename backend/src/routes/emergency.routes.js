import express from 'express';
import {
    createEmergency,
    getEmergencies,
    getEmergency,
    acceptEmergency,
    declineEmergency,
    updateEmergencyStatus,
    cancelEmergency,
    rateEmergency
} from '../controllers/emergency.controller.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.middleware.js';
import {
    createEmergencyValidation,
    objectIdValidation
} from '../middleware/validation.middleware.js';

const router = express.Router();

// Create emergency (public - can be anonymous)
router.post('/', optionalAuth, createEmergencyValidation, createEmergency);

// Get single emergency (public for tracking)
router.get('/:id', objectIdValidation('id'), getEmergency);

// Protected routes
router.get('/', protect, getEmergencies);

// Doctor actions
router.put('/:id/accept', protect, authorize('doctor'), objectIdValidation('id'), acceptEmergency);
router.put('/:id/decline', protect, authorize('doctor'), objectIdValidation('id'), declineEmergency);

// Status updates
router.put('/:id/status', protect, objectIdValidation('id'), updateEmergencyStatus);
router.put('/:id/cancel', protect, objectIdValidation('id'), cancelEmergency);

// Rating
router.post('/:id/rate', protect, objectIdValidation('id'), rateEmergency);

export default router;
