import express from 'express';
import {
    register,
    registerDoctor,
    login,
    getMe,
    updatePassword,
    logout
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import {
    registerValidation,
    loginValidation,
    doctorRegistrationValidation
} from '../middleware/validation.middleware.js';

const router = express.Router();

// Public routes
router.post('/register', registerValidation, register);
router.post('/register/doctor', doctorRegistrationValidation, registerDoctor);
router.post('/login', loginValidation, login);

// Protected routes
router.get('/me', protect, getMe);
router.put('/password', protect, updatePassword);
router.post('/logout', protect, logout);

export default router;
