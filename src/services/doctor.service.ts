import api from '@/lib/api';
import { User } from './auth.service';

export interface NearbyDoctor extends User {
    distance: string;
    eta: string;
}

export interface DoctorStats {
    stats: {
        emergenciesResponded: number;
        avgResponseTime: number;
        successRate: number;
        patientsHelped: number;
    };
    rating: number;
    totalRatings: number;
}

class DoctorService {
    // Get all doctors
    async getDoctors(params?: {
        specialty?: string;
        available?: boolean;
        verified?: boolean;
        page?: number;
        limit?: number;
    }): Promise<{ data: User[]; pagination: any }> {
        const response = await api.get('/doctors', { params });
        return response.data;
    }

    // Get nearby available doctors
    async getNearbyDoctors(
        latitude: number,
        longitude: number,
        radius: number = 2
    ): Promise<NearbyDoctor[]> {
        const response = await api.get('/doctors/nearby', {
            params: { latitude, longitude, radius }
        });
        return response.data.data;
    }

    // Get single doctor
    async getDoctor(id: string): Promise<User> {
        const response = await api.get(`/doctors/${id}`);
        return response.data.data;
    }

    // Update availability (for logged-in doctor)
    async updateAvailability(isAvailable: boolean): Promise<User> {
        const response = await api.put('/doctors/availability', { isAvailable });

        // Update stored user
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const user = JSON.parse(storedUser);
            if (user.doctorProfile) {
                user.doctorProfile.isAvailable = isAvailable;
                localStorage.setItem('user', JSON.stringify(user));
            }
        }

        return response.data.data;
    }

    // Update location (for logged-in doctor)
    async updateLocation(latitude: number, longitude: number): Promise<User> {
        const response = await api.put('/doctors/location', { latitude, longitude });
        return response.data.data;
    }

    // Update doctor profile
    async updateProfile(data: {
        specialty?: string;
        hospital?: string;
        experience?: string;
        coverageRadius?: number;
    }): Promise<User> {
        const response = await api.put('/doctors/profile', data);
        return response.data.data;
    }

    // Get doctor statistics
    async getDoctorStats(id: string): Promise<DoctorStats> {
        const response = await api.get(`/doctors/${id}/stats`);
        return response.data.data;
    }
}

export const doctorService = new DoctorService();
export default doctorService;
