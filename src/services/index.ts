export { authService } from './auth.service';
export type { User, LoginCredentials, RegisterData, DoctorRegisterData, AuthResponse } from './auth.service';

export { doctorService } from './doctor.service';
export type { NearbyDoctor, DoctorStats } from './doctor.service';

export { emergencyService } from './emergency.service';
export type { Emergency, EmergencyLocation, CreateEmergencyData } from './emergency.service';

export { socketService } from './socket.service';
