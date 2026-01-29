import { validationResult } from 'express-validator';
import { User } from '../models/index.js';

// @desc    Get all verified doctors
// @route   GET /api/doctors
// @access  Public
export const getDoctors = async (req, res, next) => {
    try {
        const {
            specialty,
            available,
            verified,
            page = 1,
            limit = 10
        } = req.query;

        const query = { role: 'doctor' };

        if (specialty) {
            query['doctorProfile.specialty'] = specialty;
        }

        if (available !== undefined) {
            query['doctorProfile.isAvailable'] = available === 'true';
        }

        if (verified !== undefined) {
            query['doctorProfile.isVerified'] = verified === 'true';
        }

        const doctors = await User.find(query)
            .select('-password -refreshToken')
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .sort({ 'doctorProfile.rating': -1 });

        const total = await User.countDocuments(query);

        res.json({
            success: true,
            data: doctors,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Get nearby available doctors
// @route   GET /api/doctors/nearby
// @access  Public
export const getNearbyDoctors = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { latitude, longitude, radius = 2 } = req.query;

        // Convert radius from km to meters for MongoDB
        const radiusInMeters = parseFloat(radius) * 1000;

        const doctors = await User.find({
            role: 'doctor',
            'doctorProfile.isVerified': true,
            'doctorProfile.isAvailable': true,
            'doctorProfile.location': {
                $nearSphere: {
                    $geometry: {
                        type: 'Point',
                        coordinates: [parseFloat(longitude), parseFloat(latitude)]
                    },
                    $maxDistance: radiusInMeters
                }
            }
        }).select('-password -refreshToken');

        // Calculate distance for each doctor
        const doctorsWithDistance = doctors.map(doc => {
            const doctor = doc.toObject();
            const docCoords = doctor.doctorProfile.location.coordinates;

            // Calculate distance using Haversine formula
            const distance = calculateDistance(
                parseFloat(latitude),
                parseFloat(longitude),
                docCoords[1],
                docCoords[0]
            );

            // Estimate ETA (assuming average speed of 30 km/h in city)
            const etaMinutes = Math.ceil((distance / 30) * 60);

            return {
                ...doctor,
                distance: `${distance.toFixed(1)} km`,
                eta: `${etaMinutes} min`
            };
        });

        res.json({
            success: true,
            data: doctorsWithDistance,
            count: doctorsWithDistance.length
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Get single doctor
// @route   GET /api/doctors/:id
// @access  Public
export const getDoctor = async (req, res, next) => {
    try {
        const doctor = await User.findOne({
            _id: req.params.id,
            role: 'doctor'
        }).select('-password -refreshToken');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        res.json({
            success: true,
            data: doctor
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Update doctor availability
// @route   PUT /api/doctors/availability
// @access  Private (Doctor only)
export const updateAvailability = async (req, res, next) => {
    try {
        const { isAvailable } = req.body;

        if (typeof isAvailable !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'isAvailable must be a boolean'
            });
        }

        const doctor = await User.findByIdAndUpdate(
            req.user._id,
            { 'doctorProfile.isAvailable': isAvailable },
            { new: true }
        ).select('-password -refreshToken');

        // Emit socket event for real-time update
        const io = req.app.get('io');
        if (io) {
            io.emit('doctor:availabilityChanged', {
                doctorId: doctor._id,
                isAvailable: doctor.doctorProfile.isAvailable
            });
        }

        res.json({
            success: true,
            message: `You are now ${isAvailable ? 'available' : 'unavailable'} for emergencies`,
            data: doctor
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Update doctor location
// @route   PUT /api/doctors/location
// @access  Private (Doctor only)
export const updateLocation = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { latitude, longitude } = req.body;

        const doctor = await User.findByIdAndUpdate(
            req.user._id,
            {
                'doctorProfile.location': {
                    type: 'Point',
                    coordinates: [parseFloat(longitude), parseFloat(latitude)]
                }
            },
            { new: true }
        ).select('-password -refreshToken');

        res.json({
            success: true,
            message: 'Location updated successfully',
            data: doctor
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/profile
// @access  Private (Doctor only)
export const updateDoctorProfile = async (req, res, next) => {
    try {
        const allowedUpdates = ['specialty', 'hospital', 'experience', 'coverageRadius'];
        const updates = {};

        allowedUpdates.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[`doctorProfile.${field}`] = req.body[field];
            }
        });

        const doctor = await User.findByIdAndUpdate(
            req.user._id,
            updates,
            { new: true, runValidators: true }
        ).select('-password -refreshToken');

        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: doctor
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Get doctor statistics
// @route   GET /api/doctors/:id/stats
// @access  Public
export const getDoctorStats = async (req, res, next) => {
    try {
        const doctor = await User.findOne({
            _id: req.params.id,
            role: 'doctor'
        }).select('doctorProfile.stats doctorProfile.rating doctorProfile.totalRatings');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        res.json({
            success: true,
            data: {
                stats: doctor.doctorProfile.stats,
                rating: doctor.doctorProfile.rating,
                totalRatings: doctor.doctorProfile.totalRatings
            }
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Verify doctor (Admin only)
// @route   PUT /api/doctors/:id/verify
// @access  Private (Admin only)
export const verifyDoctor = async (req, res, next) => {
    try {
        const doctor = await User.findOneAndUpdate(
            { _id: req.params.id, role: 'doctor' },
            { 'doctorProfile.isVerified': true },
            { new: true }
        ).select('-password -refreshToken');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        res.json({
            success: true,
            message: 'Doctor verified successfully',
            data: doctor
        });

    } catch (error) {
        next(error);
    }
};

// Helper: Calculate distance between two points (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function toRad(deg) {
    return deg * (Math.PI / 180);
}
