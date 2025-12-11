import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { bookingApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './BookingForm.css';

function BookingForm({ room, onSuccess }) {
  const [formData, setFormData] = useState({
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    checkInDate: null,
    checkOutDate: null,
    numberOfGuests: 1,
    specialRequests: ''
  });
  
  const [totalPrice, setTotalPrice] = useState(0);
  const [isAvailable, setIsAvailable] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { currentUser } = useAuth(); // GET CURRENT USER

  useEffect(() => {
    if (formData.checkInDate && formData.checkOutDate) {
      calculatePrice();
      checkAvailability();
    }
  }, [formData.checkInDate, formData.checkOutDate, formData.numberOfGuests]);

  const calculatePrice = () => {
    if (formData.checkInDate && formData.checkOutDate && room?.pricePerNight) {
      const nights = Math.ceil((formData.checkOutDate - formData.checkInDate) / (1000 * 60 * 60 * 24));
      const price = nights * room.pricePerNight;
      setTotalPrice(price);
    }
  };

  const checkAvailability = async () => {
    if (formData.checkInDate && formData.checkOutDate && room) {
      try {
        const response = await bookingApi.checkAvailability(
          room.id,
          formData.checkInDate.toISOString().split('T')[0],
          formData.checkOutDate.toISOString().split('T')[0]
        );
        setIsAvailable(response.data);
      } catch (error) {
        console.error('Error checking availability:', error);
        setIsAvailable(false);
      }
    }
  };

  const validateForm = () => {
    if (!formData.guestName.trim()) {
      setError('Name is required');
      return false;
    }
    if (!formData.guestEmail.trim()) {
      setError('Email is required');
      return false;
    }
    if (!formData.guestPhone.trim()) {
      setError('Phone is required');
      return false;
    }
    if (!formData.checkInDate || !formData.checkOutDate) {
      setError('Please select check-in and check-out dates');
      return false;
    }
    if (formData.numberOfGuests > room.maxGuests) {
      setError(`Maximum ${room.maxGuests} guests allowed`);
      return false;
    }
    if (formData.checkInDate >= formData.checkOutDate) {
      setError('Check-out date must be after check-in date');
      return false;
    }
    if (!currentUser) {
      setError('Please login to book a room');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) return;
    
    if (!isAvailable) {
      setError('Room is not available for selected dates');
      return;
    }

    setLoading(true);

    // UPDATED booking data with userId
    const bookingData = {
      userId: currentUser.id, // ADD USER ID
      room: { id: room.id },
      guestName: formData.guestName,
      guestEmail: formData.guestEmail,
      guestPhone: formData.guestPhone,
      checkInDate: formData.checkInDate.toISOString().split('T')[0],
      checkOutDate: formData.checkOutDate.toISOString().split('T')[0],
      numberOfGuests: parseInt(formData.numberOfGuests),
      specialRequests: formData.specialRequests,
      totalPrice: totalPrice
    };

    try {
      await bookingApi.createBooking(bookingData);
      alert('✅ Booking successful! Your booking is now linked to your account.');
      onSuccess();
    } catch (error) {
      console.error('Booking error:', error);
      setError(error.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  // Auto-fill form with user data if available
  useEffect(() => {
    if (currentUser && !formData.guestName && !formData.guestEmail && !formData.guestPhone) {
      setFormData(prev => ({
        ...prev,
        guestName: currentUser.fullName || '',
        guestEmail: currentUser.email || '',
        guestPhone: currentUser.phone || ''
      }));
    }
  }, [currentUser]);

  const today = new Date();

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <h3>Book Room {room?.roomNumber}</h3>
      
      {currentUser && (
        <div className="user-info-badge">
          <span>👤 Booking as: {currentUser.fullName || currentUser.email}</span>
        </div>
      )}
      
      <div className="form-row">
        <div className="form-group">
          <label>Full Name *</label>
          <input
            type="text"
            name="guestName"
            value={formData.guestName}
            onChange={handleChange}
            required
            className="form-control"
            placeholder="John Doe"
          />
        </div>
        
        <div className="form-group">
          <label>Email *</label>
          <input
            type="email"
            name="guestEmail"
            value={formData.guestEmail}
            onChange={handleChange}
            required
            className="form-control"
            placeholder="john@example.com"
          />
        </div>
      </div>
      
      <div className="form-row">
        <div className="form-group">
          <label>Phone Number *</label>
          <input
            type="tel"
            name="guestPhone"
            value={formData.guestPhone}
            onChange={handleChange}
            required
            className="form-control"
            placeholder="+1 234 567 8900"
          />
        </div>
        
        <div className="form-group">
          <label>Number of Guests *</label>
          <input
            type="number"
            name="numberOfGuests"
            min="1"
            max={room?.maxGuests || 4}
            value={formData.numberOfGuests}
            onChange={handleChange}
            required
            className="form-control"
          />
          <small className="text-muted">Max: {room?.maxGuests} guests</small>
        </div>
      </div>
      
      <div className="form-row">
        <div className="form-group">
          <label>Check-in Date *</label>
          <DatePicker
            selected={formData.checkInDate}
            onChange={(date) => {
              setFormData({...formData, checkInDate: date});
              setError('');
            }}
            minDate={today}
            className="form-control"
            dateFormat="yyyy-MM-dd"
            placeholderText="Select check-in date"
            required
            isClearable
          />
        </div>
        
        <div className="form-group">
          <label>Check-out Date *</label>
          <DatePicker
            selected={formData.checkOutDate}
            onChange={(date) => {
              setFormData({...formData, checkOutDate: date});
              setError('');
            }}
            minDate={formData.checkInDate || today}
            className="form-control"
            dateFormat="yyyy-MM-dd"
            placeholderText="Select check-out date"
            required
            isClearable
          />
        </div>
      </div>
      
      <div className="form-group">
        <label>Special Requests</label>
        <textarea
          name="specialRequests"
          value={formData.specialRequests}
          onChange={handleChange}
          className="form-control"
          rows="3"
          placeholder="Any special requirements, early check-in, late check-out, etc."
        />
      </div>
      
      {room && (
        <div className="price-summary">
          <h4>Price Summary</h4>
          <div className="price-details">
            <div className="price-row">
              <span>Room Rate:</span>
              <span>${room.pricePerNight}/night</span>
            </div>
            {formData.checkInDate && formData.checkOutDate && (
              <>
                <div className="price-row">
                  <span>Nights:</span>
                  <span>{Math.ceil((formData.checkOutDate - formData.checkInDate) / (1000 * 60 * 60 * 24))}</span>
                </div>
                <div className="price-row total">
                  <strong>Total:</strong>
                  <strong>${totalPrice}</strong>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}
      
      {!isAvailable && formData.checkInDate && formData.checkOutDate && (
        <div className="alert alert-warning">
          ⚠️ Room is not available for selected dates
        </div>
      )}
      
      {!currentUser && (
        <div className="alert alert-info">
          🔐 Please login to book a room. Your booking will be linked to your account.
        </div>
      )}
      
      <button 
        type="submit" 
        className="btn btn-primary btn-block"
        disabled={!isAvailable || loading || !formData.checkInDate || !formData.checkOutDate || !currentUser}
      >
        {loading ? 'Processing...' : 'Confirm Booking'}
      </button>
      
      <div className="form-note">
        <small>* Required fields</small>
        {currentUser && (
          <small className="note">This booking will be linked to your account: {currentUser.email}</small>
        )}
      </div>
    </form>
  );
}

export default BookingForm;