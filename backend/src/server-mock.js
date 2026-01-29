import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Initialize Socket.io
const io = new Server(httpServer, {
    cors: {
        origin: function (origin, callback) {
            // Allow all localhost origins
            if (!origin || origin.includes('localhost')) {
                callback(null, true);
            } else {
                callback(new Error('Not allowed by CORS'));
            }
        },
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        credentials: true
    }
});

// Make io accessible to routes
app.set('io', io);

// ========== IN-MEMORY DATABASE ==========
const users = new Map();
const emergencies = new Map();

const generateId = () => Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
const generateToken = (userId) => `mock_token_${userId}_${Date.now()}`;

// Seed initial data
const seedData = () => {
    // Admin
    users.set('admin001', {
        _id: 'admin001',
        id: 'admin001',
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@pulsealert.com',
        password: 'admin123',
        role: 'admin',
        isActive: true,
        createdAt: new Date()
    });

    // Doctor 1
    users.set('doctor001', {
        _id: 'doctor001',
        id: 'doctor001',
        firstName: 'Sarah',
        lastName: 'Chen',
        email: 'sarah.chen@hospital.com',
        phone: '+1-555-0101',
        password: 'doctor123',
        role: 'doctor',
        isActive: true,
        doctorProfile: {
            specialty: 'Emergency Medicine',
            licenseNumber: 'MD-2020-12345',
            hospital: 'City General Hospital',
            experience: '10+',
            rating: 4.8,
            totalRatings: 127,
            isVerified: true,
            isAvailable: true,
            location: { type: 'Point', coordinates: [-74.006, 40.7128] },
            coverageRadius: 3,
            stats: {
                emergenciesResponded: 156,
                avgResponseTime: 4.5,
                successRate: 98,
                patientsHelped: 312
            }
        },
        createdAt: new Date()
    });

    // Doctor 2
    users.set('doctor002', {
        _id: 'doctor002',
        id: 'doctor002',
        firstName: 'Michael',
        lastName: 'Roberts',
        email: 'michael.roberts@hospital.com',
        phone: '+1-555-0102',
        password: 'doctor123',
        role: 'doctor',
        isActive: true,
        doctorProfile: {
            specialty: 'Cardiology',
            licenseNumber: 'MD-2018-67890',
            hospital: 'Metro Heart Center',
            experience: '6-10',
            rating: 4.9,
            totalRatings: 89,
            isVerified: true,
            isAvailable: true,
            location: { type: 'Point', coordinates: [-74.01, 40.715] },
            coverageRadius: 2,
            stats: {
                emergenciesResponded: 98,
                avgResponseTime: 3.8,
                successRate: 99,
                patientsHelped: 245
            }
        },
        createdAt: new Date()
    });

    // Regular user
    users.set('user001', {
        _id: 'user001',
        id: 'user001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@email.com',
        phone: '+1-555-0201',
        password: 'user123',
        role: 'user',
        isActive: true,
        createdAt: new Date()
    });

    // Sample Active Emergency (Demo)
    const emergencyId = 'emergency001';
    emergencies.set(emergencyId, {
        _id: emergencyId,
        requester: 'user001',
        patientInfo: {
            name: 'John Doe',
            phone: '+1-555-0201'
        },
        description: 'Severe chest pain, difficulty breathing',
        emergencyType: 'medical',
        priority: 'high',
        status: 'searching', // This makes it show up for doctors
        location: {
            type: 'Point',
            coordinates: [-74.006, 40.7128],
            address: '123 Broadway, New York, NY'
        },
        notifiedDoctors: [
            { doctor: 'doctor001', notifiedAt: new Date(), response: 'pending' },
            { doctor: 'doctor002', notifiedAt: new Date(), response: 'pending' }
        ],
        ambulance: { dispatched: true, status: 'dispatched' },
        timeline: [
            { event: 'Emergency created', timestamp: new Date() }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
    });

    console.log('✅ Mock database seeded with sample data');
    console.log('   - 1 Active Emergency (ID: emergency001)');
};

// Token storage (mock JWT)
const tokens = new Map();

// Middleware - Allow all localhost origins
app.use(cors({
    origin: function (origin, callback) {
        if (!origin || origin.includes('localhost')) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Auth middleware
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const token = authHeader.split(' ')[1];
    const userId = tokens.get(token);

    if (!userId) {
        return res.status(401).json({ success: false, message: 'Token invalid or expired' });
    }

    const user = users.get(userId);
    if (!user) {
        return res.status(401).json({ success: false, message: 'User not found' });
    }

    req.user = user;
    next();
};

// ========== AUTH ROUTES ==========
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    // Find user by email
    let foundUser = null;
    for (const user of users.values()) {
        if (user.email.toLowerCase() === email.toLowerCase()) {
            foundUser = user;
            break;
        }
    }

    if (!foundUser || foundUser.password !== password) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Generate token
    const token = generateToken(foundUser._id);
    tokens.set(token, foundUser._id);

    // Remove password from response
    const { password: _, ...userWithoutPassword } = foundUser;

    res.json({
        success: true,
        message: 'Login successful',
        data: {
            user: userWithoutPassword,
            token
        }
    });
});

app.post('/api/auth/register', (req, res) => {
    const { firstName, lastName, email, password, phone } = req.body;

    // Check if email exists
    for (const user of users.values()) {
        if (user.email.toLowerCase() === email.toLowerCase()) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }
    }

    const newUser = {
        _id: generateId(),
        id: generateId(),
        firstName,
        lastName,
        email: email.toLowerCase(),
        phone,
        password,
        role: 'user',
        isActive: true,
        createdAt: new Date()
    };

    users.set(newUser._id, newUser);

    const token = generateToken(newUser._id);
    tokens.set(token, newUser._id);

    const { password: _, ...userWithoutPassword } = newUser;

    res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: { user: userWithoutPassword, token }
    });
});

app.post('/api/auth/register/doctor', (req, res) => {
    const { firstName, lastName, email, password, phone, specialty, licenseNumber, hospital, experience } = req.body;

    // Check if email exists
    for (const user of users.values()) {
        if (user.email.toLowerCase() === email.toLowerCase()) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }
    }

    const newDoctor = {
        _id: generateId(),
        id: generateId(),
        firstName,
        lastName,
        email: email.toLowerCase(),
        phone,
        password,
        role: 'doctor',
        isActive: true,
        doctorProfile: {
            specialty,
            licenseNumber,
            hospital,
            experience,
            rating: 5.0,
            totalRatings: 0,
            isVerified: false,
            isAvailable: false,
            location: { type: 'Point', coordinates: [0, 0] },
            coverageRadius: 2,
            stats: {
                emergenciesResponded: 0,
                avgResponseTime: 0,
                successRate: 100,
                patientsHelped: 0
            }
        },
        createdAt: new Date()
    };

    users.set(newDoctor._id, newDoctor);

    const token = generateToken(newDoctor._id);
    tokens.set(token, newDoctor._id);

    const { password: _, ...userWithoutPassword } = newDoctor;

    res.status(201).json({
        success: true,
        message: 'Doctor registration successful',
        data: { user: userWithoutPassword, token }
    });
});

app.get('/api/auth/me', authenticate, (req, res) => {
    const { password: _, ...userWithoutPassword } = req.user;
    res.json({ success: true, data: userWithoutPassword });
});

// ========== DOCTOR ROUTES ==========
app.get('/api/doctors', (req, res) => {
    const doctors = Array.from(users.values())
        .filter(u => u.role === 'doctor')
        .map(({ password: _, ...rest }) => rest);

    res.json({ success: true, data: doctors, pagination: { total: doctors.length } });
});

app.get('/api/doctors/nearby', (req, res) => {
    const { latitude, longitude, radius = 5 } = req.query;

    const doctors = Array.from(users.values())
        .filter(u => u.role === 'doctor' && u.doctorProfile?.isAvailable)
        .map(doc => ({
            ...doc,
            password: undefined,
            distance: `${(Math.random() * 2 + 0.5).toFixed(1)} km`,
            eta: `${Math.floor(Math.random() * 10 + 3)} min`
        }));

    res.json({ success: true, data: doctors });
});

app.put('/api/doctors/availability', authenticate, (req, res) => {
    const { isAvailable } = req.body;

    if (req.user.role !== 'doctor') {
        return res.status(403).json({ success: false, message: 'Not a doctor' });
    }

    req.user.doctorProfile.isAvailable = isAvailable;
    users.set(req.user._id, req.user);

    // Emit socket event
    io.emit('doctor:statusChanged', {
        doctorId: req.user._id,
        isAvailable
    });

    const { password: _, ...userWithoutPassword } = req.user;
    res.json({ success: true, data: userWithoutPassword });
});

app.put('/api/doctors/location', authenticate, (req, res) => {
    const { latitude, longitude } = req.body;

    if (req.user.role !== 'doctor') {
        return res.status(403).json({ success: false, message: 'Not a doctor' });
    }

    req.user.doctorProfile.location = {
        type: 'Point',
        coordinates: [longitude, latitude]
    };
    users.set(req.user._id, req.user);

    const { password: _, ...userWithoutPassword } = req.user;
    res.json({ success: true, data: userWithoutPassword });
});

app.get('/api/doctors/:id', (req, res) => {
    const doctor = users.get(req.params.id);
    if (!doctor || doctor.role !== 'doctor') {
        return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    const { password: _, ...doctorWithoutPassword } = doctor;
    res.json({ success: true, data: doctorWithoutPassword });
});

// ========== EMERGENCY ROUTES ==========
app.post('/api/emergencies', authenticate, (req, res) => {
    const { patientName, phone, description, latitude, longitude, address, landmark, priority, emergencyType } = req.body;

    const emergency = {
        _id: generateId(),
        requester: req.user._id,
        patientInfo: {
            name: patientName || `${req.user.firstName} ${req.user.lastName}`,
            phone: phone || req.user.phone
        },
        description: description || 'Emergency assistance needed',
        emergencyType: emergencyType || 'medical',
        priority: priority || 'medium',
        status: 'searching',
        location: {
            type: 'Point',
            coordinates: [parseFloat(longitude) || 0, parseFloat(latitude) || 0],
            address: address || 'Location detected',
            landmark
        },
        notifiedDoctors: [],
        ambulance: {
            dispatched: priority === 'high' || priority === 'critical',
            status: 'pending'
        },
        timeline: [
            { event: 'Emergency created', timestamp: new Date() },
            { event: 'Searching for nearby doctors', timestamp: new Date() }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
    };

    // Find nearby doctors
    const nearbyDoctors = Array.from(users.values())
        .filter(u => u.role === 'doctor' && u.doctorProfile?.isAvailable);

    emergency.notifiedDoctors = nearbyDoctors.map(doc => ({
        doctor: doc._id,
        notifiedAt: new Date(),
        response: 'pending'
    }));

    emergencies.set(emergency._id, emergency);

    // Notify doctors via socket
    nearbyDoctors.forEach(doctor => {
        io.to(`doctor:${doctor._id}`).emit('emergency:new', {
            emergencyId: emergency._id,
            description: emergency.description,
            priority: emergency.priority,
            location: emergency.location,
            patientName: emergency.patientInfo.name,
            distance: `${(Math.random() * 2 + 0.5).toFixed(1)} km`
        });
    });

    // Also emit to all doctors room
    io.emit('emergency:new', {
        emergencyId: emergency._id,
        description: emergency.description,
        priority: emergency.priority
    });

    res.status(201).json({
        success: true,
        message: 'Emergency created',
        data: {
            emergency,
            nearbyDoctorsCount: nearbyDoctors.length
        }
    });
});

app.get('/api/emergencies', authenticate, (req, res) => {
    let result = Array.from(emergencies.values());

    // Filter based on user role
    if (req.user.role === 'doctor') {
        result = result.filter(e =>
            e.assignedDoctor === req.user._id ||
            e.notifiedDoctors.some(nd => nd.doctor === req.user._id) ||
            e.status === 'searching' || e.status === 'pending'
        );
    } else if (req.user.role === 'user') {
        result = result.filter(e => e.requester === req.user._id);
    }

    res.json({ success: true, data: result, pagination: { total: result.length } });
});

app.get('/api/emergencies/:id', authenticate, (req, res) => {
    const emergency = emergencies.get(req.params.id);
    if (!emergency) {
        return res.status(404).json({ success: false, message: 'Emergency not found' });
    }

    // Populate assigned doctor
    if (emergency.assignedDoctor) {
        const doctor = users.get(emergency.assignedDoctor);
        if (doctor) {
            const { password: _, ...doctorWithoutPassword } = doctor;
            emergency.assignedDoctor = doctorWithoutPassword;
        }
    }

    res.json({ success: true, data: emergency });
});

app.put('/api/emergencies/:id/accept', authenticate, (req, res) => {
    if (req.user.role !== 'doctor') {
        return res.status(403).json({ success: false, message: 'Only doctors can accept' });
    }

    const emergency = emergencies.get(req.params.id);
    if (!emergency) {
        return res.status(404).json({ success: false, message: 'Emergency not found' });
    }

    if (emergency.status !== 'pending' && emergency.status !== 'searching') {
        return res.status(400).json({ success: false, message: 'Emergency already assigned' });
    }

    emergency.status = 'accepted';
    emergency.assignedDoctor = req.user._id;
    emergency.timeline.push({
        event: `Doctor ${req.user.firstName} ${req.user.lastName} accepted`,
        timestamp: new Date()
    });
    emergency.updatedAt = new Date();

    emergencies.set(emergency._id, emergency);

    // Emit socket events
    const { password: _, ...doctorWithoutPassword } = req.user;
    io.emit('emergency:accepted', {
        emergencyId: emergency._id,
        doctor: {
            id: req.user._id,
            name: `${req.user.firstName} ${req.user.lastName}`,
            specialty: req.user.doctorProfile?.specialty,
            phone: req.user.phone
        }
    });

    // Notify requester
    io.to(`user:${emergency.requester}`).emit('emergency:doctorAssigned', {
        emergencyId: emergency._id,
        doctor: doctorWithoutPassword
    });

    res.json({ success: true, data: emergency });
});

app.put('/api/emergencies/:id/decline', authenticate, (req, res) => {
    const emergency = emergencies.get(req.params.id);
    if (!emergency) {
        return res.status(404).json({ success: false, message: 'Emergency not found' });
    }

    // Update notified doctors list
    const ndIndex = emergency.notifiedDoctors.findIndex(nd => nd.doctor === req.user._id);
    if (ndIndex !== -1) {
        emergency.notifiedDoctors[ndIndex].response = 'declined';
        emergency.notifiedDoctors[ndIndex].respondedAt = new Date();
    }

    emergencies.set(emergency._id, emergency);

    res.json({ success: true, message: 'Emergency declined' });
});

app.put('/api/emergencies/:id/status', authenticate, (req, res) => {
    const { status, notes } = req.body;

    const emergency = emergencies.get(req.params.id);
    if (!emergency) {
        return res.status(404).json({ success: false, message: 'Emergency not found' });
    }

    emergency.status = status;
    emergency.timeline.push({
        event: `Status updated to ${status}`,
        details: notes,
        timestamp: new Date()
    });

    if (status === 'completed') {
        emergency.resolution = {
            outcome: 'resolved',
            completedAt: new Date()
        };
    }

    emergency.updatedAt = new Date();
    emergencies.set(emergency._id, emergency);

    io.emit('emergency:statusUpdated', {
        emergencyId: emergency._id,
        status,
        updatedAt: emergency.updatedAt
    });

    res.json({ success: true, data: emergency });
});

app.put('/api/emergencies/:id/cancel', authenticate, (req, res) => {
    const { reason } = req.body;

    const emergency = emergencies.get(req.params.id);
    if (!emergency) {
        return res.status(404).json({ success: false, message: 'Emergency not found' });
    }

    emergency.status = 'cancelled';
    emergency.timeline.push({
        event: 'Emergency cancelled',
        details: reason,
        timestamp: new Date()
    });
    emergency.updatedAt = new Date();

    emergencies.set(emergency._id, emergency);

    io.emit('emergency:cancelled', {
        emergencyId: emergency._id,
        reason
    });

    res.json({ success: true, data: emergency });
});

app.post('/api/emergencies/:id/rate', authenticate, (req, res) => {
    const { rating, feedback } = req.body;

    const emergency = emergencies.get(req.params.id);
    if (!emergency) {
        return res.status(404).json({ success: false, message: 'Emergency not found' });
    }

    emergency.resolution = {
        ...emergency.resolution,
        rating,
        feedback
    };

    emergencies.set(emergency._id, emergency);

    res.json({ success: true, data: emergency });
});

// ========== HEALTH CHECK ==========
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'PulseAlert API is running (Mock Mode)',
        timestamp: new Date().toISOString(),
        mode: 'in-memory'
    });
});

// ========== SOCKET.IO HANDLERS ==========
io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    socket.on('doctor:online', () => {
        console.log(`Doctor online: ${socket.id}`);
    });

    socket.on('doctor:offline', () => {
        console.log(`Doctor offline: ${socket.id}`);
    });

    socket.on('emergency:join', (emergencyId) => {
        socket.join(`emergency:${emergencyId}`);
        console.log(`Socket ${socket.id} joined emergency:${emergencyId}`);
    });

    socket.on('emergency:leave', (emergencyId) => {
        socket.leave(`emergency:${emergencyId}`);
    });

    socket.on('disconnect', () => {
        console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
});

// ========== 404 HANDLER ==========
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ========== START SERVER ==========
seedData();

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
    console.log(`
  🚀 PulseAlert Backend Server is running!
  
  ⚡ MODE: IN-MEMORY MOCK DATABASE (No MongoDB required)
  
  📍 Local:    http://localhost:${PORT}
  📍 API:      http://localhost:${PORT}/api
  📍 Health:   http://localhost:${PORT}/api/health
  
  🔌 Socket.io ready for real-time connections
  📦 Environment: ${process.env.NODE_ENV || 'development'}
  
  👤 Test Accounts:
     Doctor: sarah.chen@hospital.com / doctor123
     Doctor: michael.roberts@hospital.com / doctor123
     User:   john.doe@email.com / user123
  `);
});

export { io };
