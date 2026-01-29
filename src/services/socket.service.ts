import { io, Socket } from 'socket.io-client';
import { authService } from './auth.service';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

class SocketService {
    private socket: Socket | null = null;
    private listeners: Map<string, Set<Function>> = new Map();

    // Connect to socket server
    connect(): Socket {
        if (this.socket?.connected) {
            return this.socket;
        }

        const token = authService.getToken();

        this.socket = io(SOCKET_URL, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        this.socket.on('connect', () => {
            console.log('🔌 Socket connected:', this.socket?.id);
        });

        this.socket.on('disconnect', (reason) => {
            console.log('🔌 Socket disconnected:', reason);
        });

        this.socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
        });

        return this.socket;
    }

    // Disconnect from socket server
    disconnect(): void {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
        this.listeners.clear();
    }

    // Get socket instance
    getSocket(): Socket | null {
        return this.socket;
    }

    // Join emergency room for tracking
    joinEmergency(emergencyId: string): void {
        this.socket?.emit('emergency:join', emergencyId);
    }

    // Leave emergency room
    leaveEmergency(emergencyId: string): void {
        this.socket?.emit('emergency:leave', emergencyId);
    }

    // Doctor goes online
    goOnline(): void {
        this.socket?.emit('doctor:online');
    }

    // Doctor goes offline
    goOffline(): void {
        this.socket?.emit('doctor:offline');
    }

    // Update doctor location
    updateLocation(latitude: number, longitude: number): void {
        this.socket?.emit('doctor:locationUpdate', { latitude, longitude });
    }

    // Send message in emergency chat
    sendMessage(emergencyId: string, message: string): void {
        this.socket?.emit('emergency:message', { emergencyId, message });
    }

    // Subscribe to event
    on(event: string, callback: Function): void {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event)?.add(callback);

        this.socket?.on(event, (...args) => callback(...args));
    }

    // Unsubscribe from event
    off(event: string, callback?: Function): void {
        if (callback) {
            this.listeners.get(event)?.delete(callback);
            this.socket?.off(event, callback as any);
        } else {
            this.listeners.delete(event);
            this.socket?.off(event);
        }
    }

    // Subscribe to new emergency alerts (for doctors)
    onNewEmergency(callback: (data: any) => void): void {
        this.on('emergency:new', callback);
    }

    // Subscribe to emergency accepted event
    onEmergencyAccepted(callback: (data: any) => void): void {
        this.on('emergency:accepted', callback);
    }

    // Subscribe to emergency taken event
    onEmergencyTaken(callback: (data: any) => void): void {
        this.on('emergency:taken', callback);
    }

    // Subscribe to emergency status updates
    onStatusUpdated(callback: (data: any) => void): void {
        this.on('emergency:statusUpdated', callback);
    }

    // Subscribe to emergency cancelled event
    onEmergencyCancelled(callback: (data: any) => void): void {
        this.on('emergency:cancelled', callback);
    }

    // Subscribe to doctor availability changes
    onDoctorStatusChanged(callback: (data: any) => void): void {
        this.on('doctor:statusChanged', callback);
    }

    // Subscribe to new messages
    onNewMessage(callback: (data: any) => void): void {
        this.on('emergency:newMessage', callback);
    }
}

export const socketService = new SocketService();
export default socketService;
