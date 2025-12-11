import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(null);

    // Check localStorage on initial load
    useEffect(() => {
        const storedUser = localStorage.getItem('currentUser');
        const storedToken = localStorage.getItem('authToken');
        
        if (storedUser && storedToken) {
            setCurrentUser(JSON.parse(storedUser));
            setToken(storedToken);
        }
        setLoading(false);
    }, []);

    // Login function
    const login = async (email, password) => {
        try {
            const response = await axios.post('http://localhost:8080/api/auth/login', {
                email,
                password
            });
            
            if (response.data) {
                // Store in localStorage
                localStorage.setItem('currentUser', JSON.stringify(response.data));
                localStorage.setItem('authToken', 'demo-token-' + Date.now());
                localStorage.setItem('isAdmin', response.data.role === 'ADMIN' ? 'true' : 'false');
                
                setCurrentUser(response.data);
                setToken('demo-token-' + Date.now());
                return { success: true, data: response.data };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { 
                success: false, 
                error: error.response?.data?.error || 'Login failed' 
            };
        }
    };

    // Register function
    const register = async (userData) => {
        try {
            const response = await axios.post('http://localhost:8080/api/auth/register', userData);
            
            if (response.data) {
                return { success: true, data: response.data };
            }
        } catch (error) {
            console.error('Register error:', error);
            return { 
                success: false, 
                error: error.response?.data?.error || 'Registration failed' 
            };
        }
    };

    // Logout function
    const logout = () => {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('authToken');
        localStorage.removeItem('isAdmin');
        setCurrentUser(null);
        setToken(null);
    };

    // Check if user is admin
    const isAdmin = () => {
        return currentUser?.role === 'ADMIN';
    };

    const value = {
        currentUser,
        token,
        login,
        register,
        logout,
        isAdmin,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};