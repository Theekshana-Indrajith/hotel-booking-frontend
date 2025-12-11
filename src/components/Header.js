import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Header.css';

function Header() {
    const navigate = useNavigate();
    const { currentUser, logout, isAdmin } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/');
        alert('Logged out successfully');
    };

    return (
        <header className="header">
            <div className="container">
                <div className="header-content">
                    <Link to="/" className="logo">
                        <h1>🏨 Luxury Hotel</h1>
                    </Link>
                    
                    <nav className="nav">
                        <Link to="/">Home</Link>
                        <Link to="/rooms">Rooms</Link>
                        
                        {currentUser ? (
                            <>
                                <Link to="/my-bookings">My Bookings</Link>
                                {isAdmin() && (
                                    <>
                                        <Link to="/admin/rooms">Manage Rooms</Link>
                                        <Link to="/admin/bookings">Manage Bookings</Link>
                                    </>
                                )}
                                <div className="user-menu">
                                    <span className="user-greeting">
                                        👤 {currentUser.fullName || currentUser.email}
                                    </span>
                                    <button 
                                        onClick={handleLogout}
                                        className="btn btn-secondary"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="btn btn-secondary">
                                    Login
                                </Link>
                                <Link to="/register" className="btn btn-primary">
                                    Register
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </div>
        </header>
    );
}

export default Header;