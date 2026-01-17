import { useState, useEffect } from 'react';

interface UserData {
    name: string;
    email: string;
}

interface AuthState {
    isAuthenticated: boolean;
    user: UserData | null;
    isLoading: boolean;
    checkAuth: () => Promise<void>;
    logout: () => Promise<boolean>;
}

export const useAuth = (): AuthState => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState<UserData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const checkAuth = async () => {
        try {
            const response = await fetch('/api/auth/user', {
                credentials: 'include',
            });
            const data = await response.json();
            if (data.authenticated && data.user) {
                setIsAuthenticated(true);
                setUser(data.user);
            } else {
                setIsAuthenticated(false);
                setUser(null);
            }
        } catch (error) {
            setIsAuthenticated(false);
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async (): Promise<boolean> => {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include',
            });
            if (response.ok) {
                setIsAuthenticated(false);
                setUser(null);
                return true;
            }
            return false;
        } catch (error) {
            return false;
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    return { isAuthenticated, user, isLoading, checkAuth, logout };
};
