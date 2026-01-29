import mongoose from 'mongoose';

const emergencySchema = new mongoose.Schema({
    // Patient/Requester info
    requester: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },

    // For anonymous users
    patientInfo: {
        name: {
            type: String,
            required: [true, 'Patient name is required'],
            trim: true
        },
        phone: {
            type: String,
            trim: true
        },
        age: Number,
        bloodType: String,
        allergies: [String],
        medicalConditions: [String]
    },

    // Emergency details
    description: {
        type: String,
        required: [true, 'Emergency description is required'],
        maxlength: [500, 'Description cannot exceed 500 characters']
    },

    emergencyType: {
        type: String,
        enum: [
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
        ],
        default: 'other'
    },

    // Location
    location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: [true, 'Location coordinates are required']
        },
        address: {
            type: String,
            trim: true
        },
        landmark: String
    },

    // Priority level
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'high'
    },

    // Status tracking
    status: {
        type: String,
        enum: ['pending', 'searching', 'accepted', 'in_progress', 'completed', 'cancelled'],
        default: 'pending'
    },

    // Assigned doctor
    assignedDoctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },

    // Doctors who were notified
    notifiedDoctors: [{
        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        notifiedAt: {
            type: Date,
            default: Date.now
        },
        response: {
            type: String,
            enum: ['pending', 'accepted', 'declined'],
            default: 'pending'
        },
        respondedAt: Date
    }],

    // Ambulance info
    ambulance: {
        dispatched: { type: Boolean, default: false },
        dispatchedAt: Date,
        vehicleId: String,
        eta: Number, // in minutes
        status: {
            type: String,
            enum: ['pending', 'dispatched', 'en_route', 'arrived'],
            default: 'pending'
        }
    },

    // Timeline
    timeline: [{
        event: {
            type: String,
            required: true
        },
        timestamp: {
            type: Date,
            default: Date.now
        },
        details: String,
        actor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    }],

    // Response metrics
    metrics: {
        doctorResponseTime: Number, // in seconds
        doctorArrivalTime: Number, // in seconds
        resolutionTime: Number // in seconds
    },

    // Completion details
    resolution: {
        outcome: {
            type: String,
            enum: ['resolved', 'hospitalized', 'referred', 'false_alarm', 'cancelled']
        },
        notes: String,
        rating: {
            type: Number,
            min: 1,
            max: 5
        },
        feedback: String,
        completedAt: Date
    }

}, {
    timestamps: true
});

// Indexes
emergencySchema.index({ location: '2dsphere' });
emergencySchema.index({ status: 1 });
emergencySchema.index({ assignedDoctor: 1 });
emergencySchema.index({ createdAt: -1 });

// Add timeline event method
emergencySchema.methods.addTimelineEvent = function (event, details = '', actor = null) {
    this.timeline.push({
        event,
        details,
        actor,
        timestamp: new Date()
    });
    return this.save();
};

// Calculate response time
emergencySchema.methods.calculateResponseTime = function () {
    if (this.status === 'accepted' && this.timeline.length >= 2) {
        const createdEvent = this.timeline.find(t => t.event.includes('created'));
        const acceptedEvent = this.timeline.find(t => t.event.includes('accepted'));

        if (createdEvent && acceptedEvent) {
            this.metrics.doctorResponseTime =
                (new Date(acceptedEvent.timestamp) - new Date(createdEvent.timestamp)) / 1000;
        }
    }
    return this.metrics.doctorResponseTime;
};

const Emergency = mongoose.model('Emergency', emergencySchema);

export default Emergency;
