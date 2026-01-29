import { validationResult } from 'express-validator';
import { Emergency, User } from '../models/index.js';

// @desc    Create new emergency
// @route   POST /api/emergencies
// @access  Public (can be anonymous)
export const createEmergency = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const {
            patientName,
            phone,
            description,
            latitude,
            longitude,
            address,
            landmark,
            priority = 'high',
            emergencyType = 'other',
            age,
            bloodType,
            allergies,
            medicalConditions
        } = req.body;

        // Create emergency
        const emergency = await Emergency.create({
            requester: req.user?._id || null,
            patientInfo: {
                name: patientName,
                phone,
                age,
                bloodType,
                allergies: allergies || [],
                medicalConditions: medicalConditions || []
            },
            description,
            emergencyType,
            location: {
                type: 'Point',
                coordinates: [parseFloat(longitude), parseFloat(latitude)],
                address,
                landmark
            },
            priority,
            status: 'searching',
            timeline: [{
                event: 'Emergency created',
                details: description,
                actor: req.user?._id
            }]
        });

        // Find nearby available doctors
        const radiusInMeters = 2000; // 2km radius

        const nearbyDoctors = await User.find({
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
        }).limit(10);

        // Add notified doctors to emergency
        emergency.notifiedDoctors = nearbyDoctors.map(doc => ({
            doctor: doc._id,
            notifiedAt: new Date(),
            response: 'pending'
        }));

        await emergency.save();

        // Emit socket event to notify doctors
        const io = req.app.get('io');
        if (io) {
            // Notify each doctor individually
            nearbyDoctors.forEach(doctor => {
                io.to(`doctor:${doctor._id}`).emit('emergency:new', {
                    emergencyId: emergency._id,
                    patientName,
                    description,
                    location: {
                        address,
                        coordinates: [longitude, latitude]
                    },
                    priority,
                    timestamp: new Date()
                });
            });

            // Broadcast to emergency room
            io.to(`emergency:${emergency._id}`).emit('emergency:created', {
                emergency: emergency.toObject()
            });
        }

        // Auto-dispatch ambulance for high priority
        if (priority === 'high' || priority === 'critical') {
            emergency.ambulance = {
                dispatched: true,
                dispatchedAt: new Date(),
                vehicleId: `AMB-${Math.floor(1000 + Math.random() * 9000)}`,
                eta: Math.floor(8 + Math.random() * 7), // 8-15 minutes
                status: 'dispatched'
            };

            emergency.timeline.push({
                event: 'Ambulance dispatched',
                details: `Vehicle ${emergency.ambulance.vehicleId} en route`,
                timestamp: new Date()
            });

            await emergency.save();
        }

        res.status(201).json({
            success: true,
            message: 'Emergency created. Searching for nearby doctors...',
            data: {
                emergency,
                nearbyDoctorsCount: nearbyDoctors.length
            }
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Get all emergencies
// @route   GET /api/emergencies
// @access  Private
export const getEmergencies = async (req, res, next) => {
    try {
        const { status, priority, page = 1, limit = 20 } = req.query;

        const query = {};

        if (status) {
            query.status = status;
        }

        if (priority) {
            query.priority = priority;
        }

        // If doctor, show only their emergencies or ones they're notified about
        if (req.user.role === 'doctor') {
            query.$or = [
                { assignedDoctor: req.user._id },
                { 'notifiedDoctors.doctor': req.user._id }
            ];
        }

        const emergencies = await Emergency.find(query)
            .populate('requester', 'firstName lastName phone')
            .populate('assignedDoctor', 'firstName lastName doctorProfile.specialty')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        const total = await Emergency.countDocuments(query);

        res.json({
            success: true,
            data: emergencies,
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

// @desc    Get single emergency
// @route   GET /api/emergencies/:id
// @access  Public (for tracking)
export const getEmergency = async (req, res, next) => {
    try {
        const emergency = await Emergency.findById(req.params.id)
            .populate('requester', 'firstName lastName phone')
            .populate('assignedDoctor', 'firstName lastName phone avatar doctorProfile')
            .populate('notifiedDoctors.doctor', 'firstName lastName doctorProfile.specialty');

        if (!emergency) {
            return res.status(404).json({
                success: false,
                message: 'Emergency not found'
            });
        }

        res.json({
            success: true,
            data: emergency
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Doctor accepts emergency
// @route   PUT /api/emergencies/:id/accept
// @access  Private (Doctor only)
export const acceptEmergency = async (req, res, next) => {
    try {
        const emergency = await Emergency.findById(req.params.id);

        if (!emergency) {
            return res.status(404).json({
                success: false,
                message: 'Emergency not found'
            });
        }

        if (emergency.status !== 'searching' && emergency.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Emergency has already been accepted'
            });
        }

        // Update emergency
        emergency.status = 'accepted';
        emergency.assignedDoctor = req.user._id;

        // Update notified doctor response
        const notifiedDoc = emergency.notifiedDoctors.find(
            nd => nd.doctor.toString() === req.user._id.toString()
        );
        if (notifiedDoc) {
            notifiedDoc.response = 'accepted';
            notifiedDoc.respondedAt = new Date();
        }

        // Add timeline event
        emergency.timeline.push({
            event: 'Doctor accepted',
            details: `Dr. ${req.user.firstName} ${req.user.lastName} accepted the emergency`,
            actor: req.user._id,
            timestamp: new Date()
        });

        // Calculate response time
        emergency.calculateResponseTime();

        await emergency.save();

        // Update doctor stats
        await User.findByIdAndUpdate(req.user._id, {
            $inc: { 'doctorProfile.stats.emergenciesResponded': 1 }
        });

        // Emit socket events
        const io = req.app.get('io');
        if (io) {
            // Notify emergency room
            io.to(`emergency:${emergency._id}`).emit('emergency:accepted', {
                emergencyId: emergency._id,
                doctor: {
                    id: req.user._id,
                    name: `Dr. ${req.user.firstName} ${req.user.lastName}`,
                    specialty: req.user.doctorProfile?.specialty,
                    avatar: req.user.avatar
                },
                eta: '5 min' // Calculate based on distance
            });

            // Notify other doctors that emergency is taken
            emergency.notifiedDoctors.forEach(nd => {
                if (nd.doctor.toString() !== req.user._id.toString()) {
                    io.to(`doctor:${nd.doctor}`).emit('emergency:taken', {
                        emergencyId: emergency._id
                    });
                }
            });
        }

        res.json({
            success: true,
            message: 'Emergency accepted successfully',
            data: emergency
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Doctor declines emergency
// @route   PUT /api/emergencies/:id/decline
// @access  Private (Doctor only)
export const declineEmergency = async (req, res, next) => {
    try {
        const emergency = await Emergency.findById(req.params.id);

        if (!emergency) {
            return res.status(404).json({
                success: false,
                message: 'Emergency not found'
            });
        }

        // Update notified doctor response
        const notifiedDoc = emergency.notifiedDoctors.find(
            nd => nd.doctor.toString() === req.user._id.toString()
        );

        if (notifiedDoc) {
            notifiedDoc.response = 'declined';
            notifiedDoc.respondedAt = new Date();
            await emergency.save();
        }

        res.json({
            success: true,
            message: 'Emergency declined'
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Update emergency status
// @route   PUT /api/emergencies/:id/status
// @access  Private
export const updateEmergencyStatus = async (req, res, next) => {
    try {
        const { status, notes } = req.body;

        const validStatuses = ['in_progress', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        const emergency = await Emergency.findById(req.params.id);

        if (!emergency) {
            return res.status(404).json({
                success: false,
                message: 'Emergency not found'
            });
        }

        // Check if user is authorized (assigned doctor or admin)
        if (
            emergency.assignedDoctor?.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin'
        ) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this emergency'
            });
        }

        emergency.status = status;

        emergency.timeline.push({
            event: `Status changed to ${status}`,
            details: notes || '',
            actor: req.user._id,
            timestamp: new Date()
        });

        if (status === 'completed') {
            emergency.resolution = {
                outcome: 'resolved',
                notes,
                completedAt: new Date()
            };

            // Calculate resolution time
            const created = new Date(emergency.createdAt);
            const completed = new Date();
            emergency.metrics.resolutionTime = (completed - created) / 1000;

            // Update doctor stats
            await User.findByIdAndUpdate(emergency.assignedDoctor, {
                $inc: { 'doctorProfile.stats.patientsHelped': 1 }
            });
        }

        await emergency.save();

        // Emit socket event
        const io = req.app.get('io');
        if (io) {
            io.to(`emergency:${emergency._id}`).emit('emergency:statusUpdated', {
                emergencyId: emergency._id,
                status,
                updatedAt: new Date()
            });
        }

        res.json({
            success: true,
            message: `Emergency status updated to ${status}`,
            data: emergency
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Cancel emergency
// @route   PUT /api/emergencies/:id/cancel
// @access  Private
export const cancelEmergency = async (req, res, next) => {
    try {
        const { reason } = req.body;

        const emergency = await Emergency.findById(req.params.id);

        if (!emergency) {
            return res.status(404).json({
                success: false,
                message: 'Emergency not found'
            });
        }

        // Check if user can cancel
        if (
            emergency.requester?.toString() !== req.user._id.toString() &&
            emergency.assignedDoctor?.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin'
        ) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to cancel this emergency'
            });
        }

        if (emergency.status === 'completed' || emergency.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Emergency is already closed'
            });
        }

        emergency.status = 'cancelled';
        emergency.resolution = {
            outcome: 'cancelled',
            notes: reason,
            completedAt: new Date()
        };

        emergency.timeline.push({
            event: 'Emergency cancelled',
            details: reason || 'Cancelled by user',
            actor: req.user._id,
            timestamp: new Date()
        });

        await emergency.save();

        // Emit socket event
        const io = req.app.get('io');
        if (io) {
            io.to(`emergency:${emergency._id}`).emit('emergency:cancelled', {
                emergencyId: emergency._id
            });
        }

        res.json({
            success: true,
            message: 'Emergency cancelled',
            data: emergency
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Rate emergency response
// @route   POST /api/emergencies/:id/rate
// @access  Private
export const rateEmergency = async (req, res, next) => {
    try {
        const { rating, feedback } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be between 1 and 5'
            });
        }

        const emergency = await Emergency.findById(req.params.id);

        if (!emergency) {
            return res.status(404).json({
                success: false,
                message: 'Emergency not found'
            });
        }

        if (emergency.status !== 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Can only rate completed emergencies'
            });
        }

        emergency.resolution.rating = rating;
        emergency.resolution.feedback = feedback;
        await emergency.save();

        // Update doctor's rating
        if (emergency.assignedDoctor) {
            const doctor = await User.findById(emergency.assignedDoctor);
            if (doctor) {
                const currentTotal = doctor.doctorProfile.rating * doctor.doctorProfile.totalRatings;
                const newTotalRatings = doctor.doctorProfile.totalRatings + 1;
                const newRating = (currentTotal + rating) / newTotalRatings;

                doctor.doctorProfile.rating = Math.round(newRating * 10) / 10;
                doctor.doctorProfile.totalRatings = newTotalRatings;
                await doctor.save();
            }
        }

        res.json({
            success: true,
            message: 'Thank you for your feedback',
            data: emergency
        });

    } catch (error) {
        next(error);
    }
};
