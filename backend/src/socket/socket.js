import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

// Store connected users
const connectedUsers = new Map();

export const initializeSocket = (io) => {
    // Authentication middleware for socket
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (token) {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                const user = await User.findById(decoded.id).select('-password');

                if (user) {
                    socket.user = user;
                }
            }

            next();
        } catch (error) {
            // Allow connection without authentication for emergency tracking
            next();
        }
    });

    io.on('connection', (socket) => {
        console.log(`🔌 Socket connected: ${socket.id}`);

        // Store user connection
        if (socket.user) {
            connectedUsers.set(socket.user._id.toString(), socket.id);
            console.log(`👤 User connected: ${socket.user.email}`);

            // Join user-specific room
            socket.join(`user:${socket.user._id}`);

            // If doctor, join doctor room
            if (socket.user.role === 'doctor') {
                socket.join(`doctor:${socket.user._id}`);
                socket.join('doctors'); // General doctors room

                // Update last seen
                User.findByIdAndUpdate(socket.user._id, {
                    'doctorProfile.lastSeen': new Date()
                }).exec();
            }
        }

        // Join emergency room (for tracking specific emergency)
        socket.on('emergency:join', (emergencyId) => {
            socket.join(`emergency:${emergencyId}`);
            console.log(`📍 Socket ${socket.id} joined emergency:${emergencyId}`);
        });

        // Leave emergency room
        socket.on('emergency:leave', (emergencyId) => {
            socket.leave(`emergency:${emergencyId}`);
            console.log(`📍 Socket ${socket.id} left emergency:${emergencyId}`);
        });

        // Doctor goes online
        socket.on('doctor:online', async () => {
            if (socket.user && socket.user.role === 'doctor') {
                await User.findByIdAndUpdate(socket.user._id, {
                    'doctorProfile.isAvailable': true
                });

                io.emit('doctor:statusChanged', {
                    doctorId: socket.user._id,
                    isAvailable: true
                });

                console.log(`🟢 Doctor online: ${socket.user.email}`);
            }
        });

        // Doctor goes offline
        socket.on('doctor:offline', async () => {
            if (socket.user && socket.user.role === 'doctor') {
                await User.findByIdAndUpdate(socket.user._id, {
                    'doctorProfile.isAvailable': false
                });

                io.emit('doctor:statusChanged', {
                    doctorId: socket.user._id,
                    isAvailable: false
                });

                console.log(`🔴 Doctor offline: ${socket.user.email}`);
            }
        });

        // Doctor location update
        socket.on('doctor:locationUpdate', async (data) => {
            if (socket.user && socket.user.role === 'doctor') {
                const { latitude, longitude } = data;

                await User.findByIdAndUpdate(socket.user._id, {
                    'doctorProfile.location': {
                        type: 'Point',
                        coordinates: [longitude, latitude]
                    }
                });

                // Broadcast to relevant emergency rooms
                // This could be used to show real-time doctor movement on map
                socket.broadcast.emit('doctor:locationUpdated', {
                    doctorId: socket.user._id,
                    location: { latitude, longitude }
                });
            }
        });

        // Real-time chat in emergency
        socket.on('emergency:message', (data) => {
            const { emergencyId, message } = data;

            io.to(`emergency:${emergencyId}`).emit('emergency:newMessage', {
                sender: socket.user ? {
                    id: socket.user._id,
                    name: `${socket.user.firstName} ${socket.user.lastName}`,
                    role: socket.user.role
                } : { name: 'Anonymous' },
                message,
                timestamp: new Date()
            });
        });

        // Handle disconnect
        socket.on('disconnect', async () => {
            console.log(`🔌 Socket disconnected: ${socket.id}`);

            if (socket.user) {
                connectedUsers.delete(socket.user._id.toString());

                // If doctor, set offline after a delay (to handle page refreshes)
                if (socket.user.role === 'doctor') {
                    setTimeout(async () => {
                        const isStillConnected = connectedUsers.has(socket.user._id.toString());

                        if (!isStillConnected) {
                            await User.findByIdAndUpdate(socket.user._id, {
                                'doctorProfile.isAvailable': false,
                                'doctorProfile.lastSeen': new Date()
                            });

                            io.emit('doctor:statusChanged', {
                                doctorId: socket.user._id,
                                isAvailable: false
                            });
                        }
                    }, 5000); // 5 second delay
                }
            }
        });

        // Ping handler for connection health
        socket.on('ping', () => {
            socket.emit('pong');
        });
    });

    console.log('✅ Socket.io initialized');
};

// Helper function to get socket ID for a user
export const getUserSocketId = (userId) => {
    return connectedUsers.get(userId.toString());
};

// Helper function to emit to specific user
export const emitToUser = (io, userId, event, data) => {
    io.to(`user:${userId}`).emit(event, data);
};

// Helper function to emit to all doctors
export const emitToDoctors = (io, event, data) => {
    io.to('doctors').emit(event, data);
};
