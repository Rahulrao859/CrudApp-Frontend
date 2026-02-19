import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const stored = localStorage.getItem('pt_user');
        return stored ? JSON.parse(stored) : null;
    });
    const [token, setToken] = useState(() => localStorage.getItem('pt_token'));
    const [loading, setLoading] = useState(false);

    const saveAuth = (userData, tokenData) => {
        setUser(userData);
        setToken(tokenData);
        localStorage.setItem('pt_user', JSON.stringify(userData));
        localStorage.setItem('pt_token', tokenData);
    };

    const register = async (name, email, password, role = 'user') => {
        setLoading(true);
        try {
            const { data } = await api.post('/auth/register', { name, email, password, role });
            saveAuth(data.user, data.token);
            return { success: true };
        } catch (err) {
            const msg = err.response?.data?.error;
            return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg || 'Registration failed' };
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        setLoading(true);
        try {
            const { data } = await api.post('/auth/login', { email, password });
            saveAuth(data.user, data.token);
            return { success: true };
        } catch (err) {
            const msg = err.response?.data?.error;
            return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg || 'Login failed' };
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('pt_user');
        localStorage.removeItem('pt_token');
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, register, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
