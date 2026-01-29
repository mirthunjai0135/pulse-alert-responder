// Mock database for testing without MongoDB
// This provides in-memory storage for development/demo purposes

const mockUsers = new Map();
const mockEmergencies = new Map();

// Generate unique IDs
const generateId = () => Math.random().toString(36).substring(2, 15) + Date.now().toString(36);

// Mock bcrypt
const hashPassword = (password) => `hashed_${password}`;
const comparePassword = (password, hash) => hash === `hashed_${password}`;

// Mock User Model
class MockUser {
    constructor(data) {
        this._id = data._id || generateId();
        this.firstName = data.firstName;
        this.lastName = data.lastName;
        this.email = data.email?.toLowerCase();
        this.phone = data.phone;
        this.password = hashPassword(data.password || 'password123');
        this.role = data.role || 'user';
        this.avatar = data.avatar;
        this.isActive = data.isActive !== false;
        this.doctorProfile = data.doctorProfile || null;
        this.createdAt = data.createdAt || new Date();
        this.updatedAt = new Date();
    }

    async comparePassword(candidatePassword) {
        return comparePassword(candidatePassword, this.password);
    }

    toObject() {
        const obj = { ...this };
        delete obj.password;
        return obj;
    }

    static async findOne(query) {
        if (query.email) {
            for (const user of mockUsers.values()) {
                if (user.email === query.email.toLowerCase()) {
                    return user;
                }
            }
        }
        if (query._id) {
            return mockUsers.get(query._id.toString());
        }
        return null;
    }

    static async findById(id) {
        const user = mockUsers.get(id.toString());
        return {
            ...user,
            select: (fields) => {
                if (fields === '-password') {
                    const u = { ...user };
                    delete u.password;
                    return u;
                }
                return user;
            }
        };
    }

    static async find(query = {}) {
        let results = Array.from(mockUsers.values());

        if (query.role) {
            results = results.filter(u => u.role === query.role);
        }
        if (query['doctorProfile.isVerified'] !== undefined) {
            results = results.filter(u => u.doctorProfile?.isVerified === query['doctorProfile.isVerified']);
        }
        if (query['doctorProfile.isAvailable'] !== undefined) {
            results = results.filter(u => u.doctorProfile?.isAvailable === query['doctorProfile.isAvailable']);
        }

        return results;
    }

    async save() {
        this.updatedAt = new Date();
        mockUsers.set(this._id.toString(), this);
        return this;
    }

    static async create(data) {
        const user = new MockUser(data);
        await user.save();
        return user;
    }
}

// Mock Emergency Model
class MockEmergency {
    constructor(data) {
        this._id = data._id || generateId();
        this.requester = data.requester;
        this.patientInfo = data.patientInfo || {};
        this.description = data.description;
        this.emergencyType = data.emergencyType || 'medical';
        this.priority = data.priority || 'medium';
        this.status = data.status || 'pending';
        this.location = data.location || { type: 'Point', coordinates: [0, 0] };
        this.assignedDoctor = data.assignedDoctor;
        this.notifiedDoctors = data.notifiedDoctors || [];
        this.ambulance = data.ambulance || { dispatched: false, status: 'pending' };
        this.timeline = data.timeline || [];
        this.metrics = data.metrics || {};
        this.resolution = data.resolution || {};
        this.createdAt = data.createdAt || new Date();
        this.updatedAt = new Date();
    }

    addTimelineEvent(event, details = '', actor = null) {
        this.timeline.push({
            event,
            details,
            actor,
            timestamp: new Date()
        });
    }

    async save() {
        this.updatedAt = new Date();
        mockEmergencies.set(this._id.toString(), this);
        return this;
    }

    async populate(fields) {
        // Mock populate - just return self
        return this;
    }

    toObject() {
        return { ...this };
    }

    static async findById(id) {
        const emergency = mockEmergencies.get(id?.toString());
        if (!emergency) return null;
        return {
            ...emergency,
            populate: async () => emergency,
            save: async () => {
                emergency.updatedAt = new Date();
                mockEmergencies.set(emergency._id.toString(), emergency);
                return emergency;
            }
        };
    }

    static async find(query = {}) {
        let results = Array.from(mockEmergencies.values());

        if (query.requester) {
            results = results.filter(e => e.requester?.toString() === query.requester.toString());
        }
        if (query.status) {
            if (query.status.$in) {
                results = results.filter(e => query.status.$in.includes(e.status));
            } else {
                results = results.filter(e => e.status === query.status);
            }
        }
        if (query.assignedDoctor) {
            results = results.filter(e => e.assignedDoctor?.toString() === query.assignedDoctor.toString());
        }

        return {
            sort: () => ({
                limit: () => ({
                    populate: () => Promise.resolve(results)
                }),
                populate: () => Promise.resolve(results)
            }),
            populate: () => Promise.resolve(results)
        };
    }

    static async create(data) {
        const emergency = new MockEmergency(data);
        await emergency.save();
        return emergency;
    }
}

// Seed initial data
function seedMockData() {
    // Admin user
    const admin = new MockUser({
        _id: 'admin001',
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@pulsealert.com',
        password: 'admin123',
        role: 'admin'
    });
    mockUsers.set(admin._id, admin);

    // Doctor 1
    const doctor1 = new MockUser({
        _id: 'doctor001',
        firstName: 'Sarah',
        lastName: 'Chen',
        email: 'sarah.chen@hospital.com',
        phone: '+1-555-0101',
        password: 'doctor123',
        role: 'doctor',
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
        }
    });
    mockUsers.set(doctor1._id, doctor1);

    // Doctor 2
    const doctor2 = new MockUser({
        _id: 'doctor002',
        firstName: 'Michael',
        lastName: 'Roberts',
        email: 'michael.roberts@hospital.com',
        phone: '+1-555-0102',
        password: 'doctor123',
        role: 'doctor',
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
        }
    });
    mockUsers.set(doctor2._id, doctor2);

    // Regular user
    const user1 = new MockUser({
        _id: 'user001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@email.com',
        phone: '+1-555-0201',
        password: 'user123',
        role: 'user'
    });
    mockUsers.set(user1._id, user1);

    console.log('✅ Mock database seeded with sample data');
    console.log('   - 1 Admin: admin@pulsealert.com / admin123');
    console.log('   - 2 Doctors: sarah.chen@hospital.com, michael.roberts@hospital.com / doctor123');
    console.log('   - 1 User: john.doe@email.com / user123');
}

// Initialize mock data
seedMockData();

export { MockUser as User, MockEmergency as Emergency, mockUsers, mockEmergencies };
