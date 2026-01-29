import { body, param, query } from 'express-validator';

// Auth validation
export const registerValidation = [
    body('firstName')
        .trim()
        .notEmpty().withMessage('First name is required')
        .isLength({ max: 50 }).withMessage('First name cannot exceed 50 characters'),
    body('lastName')
        .trim()
        .notEmpty().withMessage('Last name is required')
        .isLength({ max: 50 }).withMessage('Last name cannot exceed 50 characters'),
    body('email')
        .trim()
        .isEmail().withMessage('Please enter a valid email')
        .normalizeEmail(),
    body('password')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone')
        .optional()
        .trim()
];

export const loginValidation = [
    body('email')
        .trim()
        .isEmail().withMessage('Please enter a valid email')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Password is required')
];

// Doctor registration validation
export const doctorRegistrationValidation = [
    ...registerValidation,
    body('specialty')
        .notEmpty().withMessage('Medical specialty is required')
        .isIn([
            'Emergency Medicine',
            'General Practice',
            'Cardiology',
            'Internal Medicine',
            'Surgery',
            'Pediatrics',
            'Orthopedics',
            'Neurology',
            'Other'
        ]).withMessage('Invalid specialty'),
    body('licenseNumber')
        .trim()
        .notEmpty().withMessage('Medical license number is required'),
    body('hospital')
        .trim()
        .notEmpty().withMessage('Hospital/Clinic affiliation is required'),
    body('experience')
        .notEmpty().withMessage('Years of experience is required')
        .isIn(['0-2', '3-5', '6-10', '10+']).withMessage('Invalid experience range')
];

// Emergency validation
export const createEmergencyValidation = [
    body('patientName')
        .trim()
        .notEmpty().withMessage('Patient name is required'),
    body('description')
        .trim()
        .notEmpty().withMessage('Emergency description is required')
        .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
    body('latitude')
        .isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
    body('longitude')
        .isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high', 'critical']).withMessage('Invalid priority level'),
    body('emergencyType')
        .optional()
        .isIn([
            'cardiac',
            'respiratory',
            'trauma',
            'allergic_reaction',
            'stroke',
            'seizure',
            'bleeding',
            'burns',
            'poisoning',
            'other'
        ]).withMessage('Invalid emergency type')
];

// Location validation
export const locationValidation = [
    body('latitude')
        .isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
    body('longitude')
        .isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required')
];

// Nearby doctors validation
export const nearbyDoctorsValidation = [
    query('latitude')
        .isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
    query('longitude')
        .isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
    query('radius')
        .optional()
        .isFloat({ min: 0.1, max: 50 }).withMessage('Radius must be between 0.1 and 50 km')
];

// MongoDB ObjectId validation
export const objectIdValidation = (paramName = 'id') => [
    param(paramName)
        .isMongoId().withMessage('Invalid ID format')
];
