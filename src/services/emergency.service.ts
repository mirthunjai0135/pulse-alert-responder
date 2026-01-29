import api from '@/lib/api';
import { User } from './auth.service';

export interface EmergencyLocation {
    type: string;
    coordinates: [number, number];
    address?: string;
    landmark?: string;
}

export interface Emergency {
    _id: string;
    requester?: User;
    patientInfo: {
        name: string;
        phone?: string;
        age?: number;
        bloodType?: string;
        allergies?: string[];
        medicalConditions?: string[];
    };
    description: string;
    emergencyType: string;
    location: EmergencyLocation;
    priority: 'low' | 'medium' | 'high' | 'critical';
    status: 'pending' | 'searching' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
    assignedDoctor?: User;
    notifiedDoctors?: Array<{
        doctor: User;
        notifiedAt: string;
        response: 'pending' | 'accepted' | 'declined';
        respondedAt?: string;
    }>;
    ambulance?: {
        dispatched: boolean;
        dispatchedAt?: string;
        vehicleId?: string;
        eta?: number;
        status: 'pending' | 'dispatched' | 'en_route' | 'arrived';
    };
    timeline: Array<{
        event: string;
        timestamp: string;
        details?: string;
        actor?: User;
    }>;
    metrics?: {
        doctorResponseTime?: number;
        doctorArrivalTime?: number;
        resolutionTime?: number;
    };
    resolution?: {
        outcome?: string;
        notes?: string;
        rating?: number;
        feedback?: string;
        completedAt?: string;
    };
    createdAt: string;
    updatedAt: string;
}

export interface CreateEmergencyData {
    patientName: string;
    phone?: string;
    description: string;
    latitude: number;
    longitude: number;
    address?: string;
    landmark?: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
    emergencyType?: string;
    age?: number;
    bloodType?: string;
    allergies?: string[];
    medicalConditions?: string[];
}

class EmergencyService {
    // Create new emergency
    async createEmergency(data: CreateEmergencyData): Promise<{
        emergency: Emergency;
        nearbyDoctorsCount: number;
    }> {
        const response = await api.post('/emergencies', data);
        return response.data.data;
    }

    // Get all emergencies (for doctors)
    async getEmergencies(params?: {
        status?: string;
        priority?: string;
        page?: number;
        limit?: number;
    }): Promise<{ data: Emergency[]; pagination: any }> {
        const response = await api.get('/emergencies', { params });
        return response.data;
    }

    // Get single emergency
    async getEmergency(id: string): Promise<Emergency> {
        const response = await api.get(`/emergencies/${id}`);
        return response.data.data;
    }

    // Doctor accepts emergency
    async acceptEmergency(id: string): Promise<Emergency> {
        const response = await api.put(`/emergencies/${id}/accept`);
        return response.data.data;
    }

    // Doctor declines emergency
    async declineEmergency(id: string): Promise<void> {
        await api.put(`/emergencies/${id}/decline`);
    }

    // Update emergency status
    async updateStatus(
        id: string,
        status: 'in_progress' | 'completed' | 'cancelled',
        notes?: string
    ): Promise<Emergency> {
        const response = await api.put(`/emergencies/${id}/status`, { status, notes });
        return response.data.data;
    }

    // Cancel emergency
    async cancelEmergency(id: string, reason?: string): Promise<Emergency> {
        const response = await api.put(`/emergencies/${id}/cancel`, { reason });
        return response.data.data;
    }

    // Rate emergency response
    async rateEmergency(id: string, rating: number, feedback?: string): Promise<Emergency> {
        const response = await api.post(`/emergencies/${id}/rate`, { rating, feedback });
        return response.data.data;
    }
}

export const emergencyService = new EmergencyService();
export default emergencyService;
