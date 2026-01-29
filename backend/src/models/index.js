import mongoose from 'mongoose';

// Check if we're in mock mode by seeing if mongoose is connected
const isConnected = () => mongoose.connection.readyState === 1;

// Dynamic exports - will be resolved at runtime
let User, Emergency;

const initModels = async () => {
    if (isConnected()) {
        // Use real Mongoose models
        const userModule = await import('./User.model.js');
        const emergencyModule = await import('./Emergency.model.js');
        User = userModule.default;
        Emergency = emergencyModule.default;
    } else {
        // Use mock models
        const mockModule = await import('./Mock.model.js');
        User = mockModule.User;
        Emergency = mockModule.Emergency;
    }
    return { User, Emergency };
};

// For ESM compatibility, we'll export real models and let the mock override happen at controller level
import UserModel from './User.model.js';
import EmergencyModel from './Emergency.model.js';

export { UserModel as User, EmergencyModel as Emergency, initModels };
