import api from '@/lib/api';

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
}

export interface DoctorRegisterData extends RegisterData {
    specialty: string;
    licenseNumber: string;
    hospital: string;
    experience: string;
}

export interface User {
    id: string;
    _id?: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    role: 'user' | 'doctor' | 'admin';
    avatar?: string;
    createdAt?: string;
    doctorProfile?: {
        specialty: string;
        licenseNumber: string;
        hospital: string;
        experience: string;
        rating: number;
        totalRatings: number;
        isVerified: boolean;
        isAvailable: boolean;
        location?: {
            type: string;
            coordinates: [number, number];
        };
        coverageRadius: number;
        stats: {
            emergenciesResponded: number;
            avgResponseTime: number;
            successRate: number;
            patientsHelped: number;
        };
    };
}

export interface AuthResponse {
    success: boolean;
    message: string;
    data: {
        user: User;
        token: string;
    };
}

class AuthService {
    // Login
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/auth/login', credentials);

        if (response.data.success) {
            localStorage.setItem('token', response.data.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.data.user));
        }

        return response.data;
    }

    // Register user
    async register(data: RegisterData): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/auth/register', data);

        if (response.data.success) {
            localStorage.setItem('token', response.data.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.data.user));
        }

        return response.data;
    }

    // Register doctor
    async registerDoctor(data: DoctorRegisterData): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/auth/register/doctor', data);

        if (response.data.success) {
            localStorage.setItem('token', response.data.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.data.user));
        }

        return response.data;
    }

    // Get current user
    async getMe(): Promise<User> {
        const response = await api.get<{ success: boolean; data: User }>('/auth/me');
        return response.data.data;
    }

    // Update password
    async updatePassword(currentPassword: string, newPassword: string): Promise<void> {
        await api.put('/auth/password', { currentPassword, newPassword });
    }

    // Logout
    logout(): void {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }

    // Check if user is logged in
    isAuthenticated(): boolean {
        return !!localStorage.getItem('token');
    }

    // Get stored user
    getStoredUser(): User | null {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                return JSON.parse(userStr);
            } catch {
                return null;
            }
        }
        return null;
    }

    // Get stored token
    getToken(): string | null {
        return localStorage.getItem('token');
    }
}

export const authService = new AuthService();
export default authService;
