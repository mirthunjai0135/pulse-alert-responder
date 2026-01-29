import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService, User, LoginCredentials, RegisterData, DoctorRegisterData } from '@/services/auth.service';
import { socketService } from '@/services/socket.service';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    registerUser: (data: RegisterData) => Promise<void>;
    registerDoctor: (data: DoctorRegisterData) => Promise<void>;
    logout: () => void;
    updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Initialize auth state on mount
    useEffect(() => {
        const initAuth = async () => {
            const token = authService.getToken();
            const storedUser = authService.getStoredUser();

            if (token && storedUser) {
                try {
                    // Verify token is still valid
                    const currentUser = await authService.getMe();
                    setUser(currentUser);

                    // Connect to socket
                    socketService.connect();

                    // If doctor, go online
                    if (currentUser.role === 'doctor' && currentUser.doctorProfile?.isAvailable) {
                        socketService.goOnline();
                    }
                } catch (error) {
                    // Token is invalid, clear storage
                    authService.logout();
                    setUser(null);
                }
            }

            setIsLoading(false);
        };

        initAuth();

        // Cleanup on unmount
        return () => {
            socketService.disconnect();
        };
    }, []);

    const login = async (credentials: LoginCredentials) => {
        const response = await authService.login(credentials);
        setUser(response.data.user);

        // Connect to socket after login
        socketService.connect();

        // If doctor, go online
        if (response.data.user.role === 'doctor') {
            socketService.goOnline();
        }
    };

    const registerUser = async (data: RegisterData) => {
        const response = await authService.register(data);
        setUser(response.data.user);

        // Connect to socket
        socketService.connect();
    };

    const registerDoctor = async (data: DoctorRegisterData) => {
        const response = await authService.registerDoctor(data);
        setUser(response.data.user);

        // Connect to socket
        socketService.connect();
    };

    const logout = () => {
        // If doctor, go offline before disconnecting
        if (user?.role === 'doctor') {
            socketService.goOffline();
        }

        socketService.disconnect();
        authService.logout();
        setUser(null);
    };

    const updateUser = (updatedUser: User) => {
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
    };

    const value: AuthContextType = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        registerUser,
        registerDoctor,
        logout,
        updateUser,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
