import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './Register.css';

function Register() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        fullName: '',
        phone: ''
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [emailAvailable, setEmailAvailable] = useState(true);
    const [usernameAvailable, setUsernameAvailable] = useState(true);
    const navigate = useNavigate();
    const { register } = useAuth();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        
        // Clear specific error when typing
        if (errors[e.target.name]) {
            setErrors({
                ...errors,
                [e.target.name]: ''
            });
        }
    };

    const checkEmailAvailability = async () => {
        if (!formData.email) return;
        
        try {
            const response = await axios.get(`http://localhost:8080/api/auth/check-email/${formData.email}`);
            setEmailAvailable(!response.data);
            return !response.data;
        } catch (error) {
            console.error('Error checking email:', error);
            return true;
        }
    };

    const checkUsernameAvailability = async () => {
        if (!formData.username) return;
        
        try {
            const response = await axios.get(`http://localhost:8080/api/auth/check-username/${formData.username}`);
            setUsernameAvailable(!response.data);
            return !response.data;
        } catch (error) {
            console.error('Error checking username:', error);
            return true;
        }
    };

    const validateForm = async () => {
        const newErrors = {};
        
        // Username validation
        if (!formData.username) {
            newErrors.username = 'Username is required';
        } else if (formData.username.length < 3) {
            newErrors.username = 'Username must be at least 3 characters';
        } else {
            const usernameAvail = await checkUsernameAvailability();
            if (!usernameAvail) {
                newErrors.username = 'Username already taken';
            }
        }
        
        // Email validation
        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        } else {
            const emailAvail = await checkEmailAvailability();
            if (!emailAvail) {
                newErrors.email = 'Email already registered';
            }
        }
        
        // Password validation
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        
        // Confirm password
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }
        
        // Full name validation
        if (!formData.fullName) {
            newErrors.fullName = 'Full name is required';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        const isValid = await validateForm();
        
        if (!isValid) {
            setLoading(false);
            return;
        }

        const userData = {
            username: formData.username,
            email: formData.email,
            password: formData.password,
            fullName: formData.fullName,
            phone: formData.phone,
            role: 'USER'
        };

        const result = await register(userData);
        
        if (result.success) {
            alert('Registration successful! Please login.');
            navigate('/login');
        } else {
            setErrors({ general: result.error });
        }
        
        setLoading(false);
    };

    return (
        <div className="register-page">
            <div className="container">
                <div className="register-card">
                    <div className="register-header">
                        <h2>Create Account</h2>
                        <p>Join our luxury hotel community</p>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="register-form">
                        {errors.general && (
                            <div className="alert alert-danger">
                                {errors.general}
                            </div>
                        )}
                        
                        <div className="form-row">
                            <div className="form-group">
                                <label>Full Name *</label>
                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                                    placeholder="John Doe"
                                />
                                {errors.fullName && (
                                    <div className="invalid-feedback">{errors.fullName}</div>
                                )}
                            </div>
                            
                            <div className="form-group">
                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="form-control"
                                    placeholder="+1234567890"
                                />
                            </div>
                        </div>
                        
                        <div className="form-row">
                            <div className="form-group">
                                <label>Username *</label>
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    className={`form-control ${errors.username ? 'is-invalid' : ''}`}
                                    placeholder="johndoe"
                                />
                                {errors.username && (
                                    <div className="invalid-feedback">{errors.username}</div>
                                )}
                            </div>
                            
                            <div className="form-group">
                                <label>Email *</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                    placeholder="john@example.com"
                                />
                                {errors.email && (
                                    <div className="invalid-feedback">{errors.email}</div>
                                )}
                            </div>
                        </div>
                        
                        <div className="form-row">
                            <div className="form-group">
                                <label>Password *</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                    placeholder="At least 6 characters"
                                />
                                {errors.password && (
                                    <div className="invalid-feedback">{errors.password}</div>
                                )}
                            </div>
                            
                            <div className="form-group">
                                <label>Confirm Password *</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                                    placeholder="Confirm your password"
                                />
                                {errors.confirmPassword && (
                                    <div className="invalid-feedback">{errors.confirmPassword}</div>
                                )}
                            </div>
                        </div>
                        
                        <button 
                            type="submit" 
                            className="btn btn-primary btn-block"
                            disabled={loading}
                        >
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                        
                        <div className="register-footer">
                            <p className="text-center">
                                Already have an account?{' '}
                                <Link to="/login" className="text-link">
                                    Sign in here
                                </Link>
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Register;