import React, { useState, useEffect } from 'react';
import { bookingApi, authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './MyBookings.css';

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser) {
      fetchUserBookings();
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  const fetchUserBookings = async () => {
    if (!currentUser?.id) {
      setError('No user logged in');
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Use the new endpoint that gets bookings by user ID
      const response = await bookingApi.getBookingsByUserId(currentUser.id);
      setBookings(response.data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      // Fallback to email-based search
      try {
        const emailResponse = await bookingApi.getBookingsByEmail(currentUser.email);
        setBookings(emailResponse.data || []);
      } catch (emailError) {
        setError('Failed to load bookings. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await bookingApi.cancelBooking(bookingId);
      // Update local state
      setBookings(bookings.map(booking => 
        booking.id === bookingId 
          ? { ...booking, status: 'CANCELLED' }
          : booking
      ));
      alert('✅ Booking cancelled successfully');
    } catch (error) {
      console.error('Error cancelling booking:', error);
      alert('❌ Failed to cancel booking. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateTotalNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const timeDiff = checkOutDate.getTime() - checkInDate.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  };

  if (!currentUser) {
    return (
      <div className="my-bookings">
        <div className="container">
          <h1>My Bookings</h1>
          <div className="not-logged-in">
            <div className="not-logged-in-card">
              <h3>🔒 Please Login to View Your Bookings</h3>
              <p>You need to be logged in to see your booking history and manage reservations.</p>
              <p className="note">Bookings are now linked to your user account.</p>
              <div className="auth-links">
                <a href="/login" className="btn btn-primary">Login</a>
                <a href="/register" className="btn btn-secondary">Register</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-bookings">
      <div className="container">
        <div className="page-header">
          <h1>My Bookings</h1>
          <div className="user-info">
            <span className="user-email">
              📧 {currentUser.email}
            </span>
            {currentUser.fullName && (
              <span className="user-name">
                👤 {currentUser.fullName}
              </span>
            )}
            <span className="user-id">
              🆔 User ID: {currentUser.id}
            </span>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
            <button onClick={fetchUserBookings} className="btn btn-sm btn-primary retry-btn">
              Retry
            </button>
          </div>
        )}

        <div className="bookings-summary">
          <div className="summary-card">
            <h4>Booking Summary</h4>
            <div className="summary-stats">
              <div className="stat">
                <span className="stat-label">Total Bookings:</span>
                <span className="stat-value">{bookings.length}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Active Bookings:</span>
                <span className="stat-value">
                  {bookings.filter(b => b.status === 'CONFIRMED').length}
                </span>
              </div>
              <div className="stat">
                <span className="stat-label">Cancelled:</span>
                <span className="stat-value">
                  {bookings.filter(b => b.status === 'CANCELLED').length}
                </span>
              </div>
            </div>
            <div className="summary-note">
              <small>All bookings are now linked to your user account.</small>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading your bookings...</p>
          </div>
        ) : (
          <>
            {bookings.length === 0 ? (
              <div className="no-bookings">
                <div className="no-bookings-card">
                  <div className="no-bookings-icon">📋</div>
                  <h3>No Bookings Found</h3>
                  <p>You haven't made any bookings yet.</p>
                  <p className="note">Bookings are now linked to your user account ({currentUser.email}).</p>
                  <a href="/rooms" className="btn btn-primary">
                    Browse Rooms
                  </a>
                </div>
              </div>
            ) : (
              <div className="bookings-container">
                <div className="bookings-header">
                  <h3>Your Booking History</h3>
                  <button onClick={fetchUserBookings} className="btn btn-secondary btn-sm">
                    Refresh
                  </button>
                </div>
                
                <div className="bookings-list">
                  {bookings
                    .sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate))
                    .map(booking => (
                      <div key={booking.id} className="booking-item">
                        <div className="booking-header">
                          <div className="booking-id">
                            <span className="label">Booking ID:</span>
                            <span className="value">#{booking.id}</span>
                          </div>
                          <span className={`booking-status status-${booking.status.toLowerCase()}`}>
                            {booking.status}
                          </span>
                        </div>
                        
                        <div className="booking-details">
                          <div className="detail-section">
                            <h5>Room Information</h5>
                            <div className="detail-row">
                              <span className="label">Room:</span>
                              <span className="value">
                                Room {booking.room?.roomNumber} ({booking.room?.roomType})
                              </span>
                            </div>
                            <div className="detail-row">
                              <span className="label">Nights:</span>
                              <span className="value">
                                {calculateTotalNights(booking.checkInDate, booking.checkOutDate)} nights
                              </span>
                            </div>
                            <div className="detail-row">
                              <span className="label">Guests:</span>
                              <span className="value">{booking.numberOfGuests}</span>
                            </div>
                          </div>
                          
                          <div className="detail-section">
                            <h5>Dates</h5>
                            <div className="detail-row">
                              <span className="label">Check-in:</span>
                              <span className="value">{formatDate(booking.checkInDate)}</span>
                            </div>
                            <div className="detail-row">
                              <span className="label">Check-out:</span>
                              <span className="value">{formatDate(booking.checkOutDate)}</span>
                            </div>
                            <div className="detail-row">
                              <span className="label">Booked on:</span>
                              <span className="value">{formatDate(booking.bookingDate)}</span>
                            </div>
                          </div>
                          
                          <div className="detail-section">
                            <h5>Price & Actions</h5>
                            <div className="detail-row">
                              <span className="label">Total Price:</span>
                              <span className="value price">${booking.totalPrice}</span>
                            </div>
                            {booking.specialRequests && (
                              <div className="detail-row">
                                <span className="label">Requests:</span>
                                <span className="value requests">{booking.specialRequests}</span>
                              </div>
                            )}
                            <div className="booking-actions">
                              {booking.status === 'CONFIRMED' && (
                                <button 
                                  onClick={() => handleCancelBooking(booking.id)}
                                  className="btn btn-danger btn-sm"
                                >
                                  Cancel Booking
                                </button>
                              )}
                              <button 
                                onClick={() => alert(`Booking details for #${booking.id}\nLinked to user ID: ${booking.user?.id || 'N/A'}`)}
                                className="btn btn-secondary btn-sm"
                              >
                                View Details
                              </button>
                            </div>
                          </div>
                        </div>
                        
                        <div className="booking-footer">
                          <div className="guest-info">
                            <span className="guest-name">{booking.guestName}</span>
                            <span className="guest-email">{booking.guestEmail}</span>
                            <span className="guest-phone">{booking.guestPhone}</span>
                          </div>
                          {booking.user && (
                            <div className="user-reference">
                              <small>Linked to User ID: {booking.user.id}</small>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default MyBookings;