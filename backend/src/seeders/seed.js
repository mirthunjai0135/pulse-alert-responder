import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { User, Emergency } from '../models/index.js';

dotenv.config();

const seedDatabase = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pulse-alert');
        console.log('Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Emergency.deleteMany({});
        console.log('Cleared existing data');

        // Create admin user
        const adminPassword = await bcrypt.hash('admin123', 12);
        const admin = await User.create({
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@pulsealert.com',
            password: adminPassword,
            phone: '+1234567890',
            role: 'admin',
            isActive: true
        });
        console.log('Created admin user');

        // Create sample doctors
        const doctors = [
            {
                firstName: 'Sarah',
                lastName: 'Chen',
                email: 'sarah.chen@hospital.com',
                password: await bcrypt.hash('doctor123', 12),
                phone: '+1 555-0101',
                role: 'doctor',
                avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop&crop=face',
                doctorProfile: {
                    specialty: 'Emergency Medicine',
                    licenseNumber: 'MD-2024-0001',
                    hospital: 'City General Hospital',
                    experience: '6-10',
                    rating: 4.9,
                    totalRatings: 127,
                    isVerified: true,
                    isAvailable: true,
                    location: {
                        type: 'Point',
                        coordinates: [-73.9654, 40.7829] // NYC Central Park
                    },
                    coverageRadius: 2,
                    stats: {
                        emergenciesResponded: 156,
                        avgResponseTime: 3.2,
                        successRate: 98,
                        patientsHelped: 312
                    }
                }
            },
            {
                firstName: 'Michael',
                lastName: 'Roberts',
                email: 'michael.roberts@hospital.com',
                password: await bcrypt.hash('doctor123', 12),
                phone: '+1 555-0102',
                role: 'doctor',
                avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop&crop=face',
                doctorProfile: {
                    specialty: 'General Practice',
                    licenseNumber: 'MD-2024-0002',
                    hospital: 'Manhattan Medical Center',
                    experience: '10+',
                    rating: 4.7,
                    totalRatings: 89,
                    isVerified: true,
                    isAvailable: true,
                    location: {
                        type: 'Point',
                        coordinates: [-73.9800, 40.7614] // Times Square area
                    },
                    coverageRadius: 2,
                    stats: {
                        emergenciesResponded: 47,
                        avgResponseTime: 3.5,
                        successRate: 98,
                        patientsHelped: 156
                    }
                }
            },
            {
                firstName: 'Emily',
                lastName: 'Watson',
                email: 'emily.watson@hospital.com',
                password: await bcrypt.hash('doctor123', 12),
                phone: '+1 555-0103',
                role: 'doctor',
                avatar: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=200&h=200&fit=crop&crop=face',
                doctorProfile: {
                    specialty: 'Cardiology',
                    licenseNumber: 'MD-2024-0003',
                    hospital: 'Heart Care Institute',
                    experience: '6-10',
                    rating: 4.8,
                    totalRatings: 65,
                    isVerified: true,
                    isAvailable: false,
                    location: {
                        type: 'Point',
                        coordinates: [-73.9712, 40.7831] // Upper West Side
                    },
                    coverageRadius: 3,
                    stats: {
                        emergenciesResponded: 92,
                        avgResponseTime: 4.1,
                        successRate: 99,
                        patientsHelped: 184
                    }
                }
            },
            {
                firstName: 'James',
                lastName: 'Wilson',
                email: 'james.wilson@hospital.com',
                password: await bcrypt.hash('doctor123', 12),
                phone: '+1 555-0104',
                role: 'doctor',
                avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=200&h=200&fit=crop&crop=face',
                doctorProfile: {
                    specialty: 'Internal Medicine',
                    licenseNumber: 'MD-2024-0004',
                    hospital: 'Brooklyn Medical',
                    experience: '3-5',
                    rating: 4.6,
                    totalRatings: 42,
                    isVerified: true,
                    isAvailable: true,
                    location: {
                        type: 'Point',
                        coordinates: [-73.9442, 40.6782] // Brooklyn
                    },
                    coverageRadius: 2,
                    stats: {
                        emergenciesResponded: 28,
                        avgResponseTime: 4.8,
                        successRate: 95,
                        patientsHelped: 56
                    }
                }
            }
        ];

        await User.insertMany(doctors);
        console.log('Created sample doctors');

        // Create sample regular user
        const user = await User.create({
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@email.com',
            password: await bcrypt.hash('user123', 12),
            phone: '+1 555-0200',
            role: 'user',
            isActive: true
        });
        console.log('Created sample user');

        // Create sample emergency
        const sampleEmergency = await Emergency.create({
            requester: user._id,
            patientInfo: {
                name: 'John Doe',
                phone: '+1 555-0200',
                age: 35,
                bloodType: 'O+',
                allergies: ['Penicillin'],
                medicalConditions: ['Hypertension']
            },
            description: 'Chest pain, difficulty breathing',
            emergencyType: 'cardiac',
            location: {
                type: 'Point',
                coordinates: [-73.9654, 40.7829],
                address: '245 Park Avenue, NYC',
                landmark: 'Near Central Park'
            },
            priority: 'high',
            status: 'completed',
            assignedDoctor: (await User.findOne({ email: 'sarah.chen@hospital.com' }))._id,
            timeline: [
                { event: 'Emergency created', details: 'Chest pain, difficulty breathing', timestamp: new Date(Date.now() - 3600000) },
                { event: 'Doctor accepted', details: 'Dr. Sarah Chen accepted the emergency', timestamp: new Date(Date.now() - 3540000) },
                { event: 'Status changed to in_progress', timestamp: new Date(Date.now() - 3300000) },
                { event: 'Status changed to completed', details: 'Patient stabilized', timestamp: new Date(Date.now() - 1800000) }
            ],
            ambulance: {
                dispatched: true,
                dispatchedAt: new Date(Date.now() - 3600000),
                vehicleId: 'AMB-2847',
                eta: 12,
                status: 'arrived'
            },
            metrics: {
                doctorResponseTime: 60,
                doctorArrivalTime: 300,
                resolutionTime: 1800
            },
            resolution: {
                outcome: 'resolved',
                notes: 'Patient stabilized and transported to hospital for further observation',
                rating: 5,
                feedback: 'Dr. Chen was extremely professional and calming',
                completedAt: new Date(Date.now() - 1800000)
            }
        });
        console.log('Created sample emergency');

        console.log('\n✅ Database seeded successfully!\n');
        console.log('Test Accounts:');
        console.log('==============');
        console.log('Admin:  admin@pulsealert.com / admin123');
        console.log('Doctor: sarah.chen@hospital.com / doctor123');
        console.log('Doctor: michael.roberts@hospital.com / doctor123');
        console.log('User:   john.doe@email.com / user123');
        console.log('');

        process.exit(0);

    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
