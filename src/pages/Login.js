import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

function Login() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const from = location.state?.from || '/';

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!formData.email || !formData.password) {
            setError('Please fill in all fields');
            setLoading(false);
            return;
        }

        const result = await login(formData.email, formData.password);
        
        if (result.success) {
            alert(`Welcome back, ${result.data.fullName || result.data.email}!`);
            navigate(from, { replace: true });
        } else {
            setError(result.error);
        }
        
        setLoading(false);
    };

    return (
        <div className="login-page">
            <div className="container">
                <div className="login-container">
                    <div className="login-card">
                        <div className="login-header">
                            <h2>Welcome Back</h2>
                            <p>Sign in to your account</p>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="login-form">
                            {error && (
                                <div className="alert alert-danger">
                                    {error}
                                </div>
                            )}
                            
                            <div className="form-group">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="form-control"
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>
                            
                            <div className="form-group">
                                <label>Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="form-control"
                                    placeholder="Enter your password"
                                    required
                                />
                            </div>
                            
                            <button 
                                type="submit" 
                                className="btn btn-primary btn-block"
                                disabled={loading}
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                            </button>
                            
                            <div className="login-footer">
                                <p className="text-center">
                                    Don't have an account?{' '}
                                    <Link to="/register" className="text-link">
                                        Sign up here
                                    </Link>
                                </p>
                            </div>
                        </form>
                        
                        <div className="demo-credentials">
                            <h4>Demo Credentials:</h4>
                            <p><strong>Admin:</strong> admin@hotel.com / admin123</p>
                            <p><strong>User:</strong> john@example.com / password</p>
                        </div>
                    </div>
                    
                    <div className="login-side">
                        <div className="side-content">
                            <h2>Luxury Hotel Booking</h2>
                            <p>Book your perfect stay with us</p>
                            <div className="features-list">
                                <div className="feature">
                                    <span className="feature-icon">🏨</span>
                                    <span>Luxury Rooms</span>
                                </div>
                                <div className="feature">
                                    <span className="feature-icon">📅</span>
                                    <span>Easy Booking</span>
                                </div>
                                <div className="feature">
                                    <span className="feature-icon">⭐</span>
                                    <span>Best Service</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;