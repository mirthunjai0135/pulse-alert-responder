import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    // Basic Info
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true,
        maxlength: [50, 'First name cannot exceed 50 characters']
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true,
        maxlength: [50, 'Last name cannot exceed 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false // Don't include password in queries by default
    },
    phone: {
        type: String,
        trim: true
    },
    avatar: {
        type: String,
        default: ''
    },

    // Role
    role: {
        type: String,
        enum: ['user', 'doctor', 'admin'],
        default: 'user'
    },

    // Doctor-specific fields
    doctorProfile: {
        specialty: {
            type: String,
            enum: [
                'Emergency Medicine',
                'General Practice',
                'Cardiology',
                'Internal Medicine',
                'Surgery',
                'Pediatrics',
                'Orthopedics',
                'Neurology',
                'Other'
            ]
        },
        licenseNumber: {
            type: String,
            trim: true
        },
        hospital: {
            type: String,
            trim: true
        },
        experience: {
            type: String,
            enum: ['0-2', '3-5', '6-10', '10+']
        },
        rating: {
            type: Number,
            default: 5.0,
            min: 0,
            max: 5
        },
        totalRatings: {
            type: Number,
            default: 0
        },
        isVerified: {
            type: Boolean,
            default: false
        },
        verificationDocument: {
            type: String
        },

        // Availability
        isAvailable: {
            type: Boolean,
            default: false
        },

        // Location for finding nearby doctors
        location: {
            type: {
                type: String,
                enum: ['Point'],
                default: 'Point'
            },
            coordinates: {
                type: [Number], // [longitude, latitude]
                default: [0, 0]
            }
        },

        // Coverage radius in kilometers
        coverageRadius: {
            type: Number,
            default: 2
        },

        // Stats
        stats: {
            emergenciesResponded: { type: Number, default: 0 },
            avgResponseTime: { type: Number, default: 0 }, // in minutes
            successRate: { type: Number, default: 100 },
            patientsHelped: { type: Number, default: 0 }
        }
    },

    // Notifications settings
    notifications: {
        email: { type: Boolean, default: true },
        push: { type: Boolean, default: true },
        sms: { type: Boolean, default: false }
    },

    // Account status
    isActive: {
        type: Boolean,
        default: true
    },

    // Refresh token for auth
    refreshToken: {
        type: String,
        select: false
    }

}, {
    timestamps: true
});

// Index for geospatial queries (finding nearby doctors)
userSchema.index({ 'doctorProfile.location': '2dsphere' });
userSchema.index({ email: 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function () {
    return `${this.firstName} ${this.lastName}`;
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }

    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// JSON transformation
userSchema.set('toJSON', {
    virtuals: true,
    transform: function (doc, ret) {
        delete ret.password;
        delete ret.refreshToken;
        delete ret.__v;
        return ret;
    }
});

const User = mongoose.model('User', userSchema);

export default User;
