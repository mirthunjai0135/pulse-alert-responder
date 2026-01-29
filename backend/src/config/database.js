import mongoose from 'mongoose';

let useMockDatabase = false;

const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pulse-alert';

        // Set a short timeout for initial connection
        const conn = await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 5000,
            connectTimeoutMS: 5000,
        });

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

        // Handle connection events
        mongoose.connection.on('error', (err) => {
            console.error(`❌ MongoDB connection error: ${err}`);
        });

        mongoose.connection.on('disconnected', () => {
            console.log('⚠️ MongoDB disconnected');
        });

        // Graceful shutdown
        process.on('SIGINT', async () => {
            await mongoose.connection.close();
            console.log('MongoDB connection closed due to app termination');
            process.exit(0);
        });

    } catch (error) {
        console.log(`\n⚠️ MongoDB not available: ${error.message}`);
        console.log(`\n🔄 Switching to IN-MEMORY MOCK DATABASE for demo purposes.\n`);
        console.log(`   This is for development/demo only. Data will not persist.\n`);
        useMockDatabase = true;

        // Import and initialize mock database
        await import('../models/Mock.model.js');
    }
};

export const isMockMode = () => useMockDatabase;
export default connectDB;
