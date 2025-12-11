import React from 'react';
import { format } from 'date-fns';

function BookingCard({ booking, onCancel }) {
  const getStatusColor = (status) => {
    switch(status) {
      case 'CONFIRMED': return 'status-confirmed';
      case 'CANCELLED': return 'status-cancelled';
      case 'PENDING': return 'status-pending';
      case 'COMPLETED': return 'status-completed';
      default: return '';
    }
  };

  return (
    <div className="booking-card">
      <div className="booking-header">
        <h3>Booking #{booking.id}</h3>
        <span className={`status-badge ${getStatusColor(booking.status)}`}>
          {booking.status}
        </span>
      </div>
      
      <div className="booking-details">
        <div className="detail-row">
          <span className="label">Room:</span>
          <span className="value">Room {booking.room?.roomNumber} ({booking.room?.roomType})</span>
        </div>
        <div className="detail-row">
          <span className="label">Guest:</span>
          <span className="value">{booking.guestName}</span>
        </div>
        <div className="detail-row">
          <span className="label">Email:</span>
          <span className="value">{booking.guestEmail}</span>
        </div>
        <div className="detail-row">
          <span className="label">Check-in:</span>
          <span className="value">
            {booking.checkInDate && format(new Date(booking.checkInDate), 'MMM dd, yyyy')}
          </span>
        </div>
        <div className="detail-row">
          <span className="label">Check-out:</span>
          <span className="value">
            {booking.checkOutDate && format(new Date(booking.checkOutDate), 'MMM dd, yyyy')}
          </span>
        </div>
        <div className="detail-row">
          <span className="label">Guests:</span>
          <span className="value">{booking.numberOfGuests}</span>
        </div>
        <div className="detail-row">
          <span className="label">Total Price:</span>
          <span className="value">${booking.totalPrice}</span>
        </div>
        {booking.specialRequests && (
          <div className="detail-row">
            <span className="label">Special Requests:</span>
            <span className="value">{booking.specialRequests}</span>
          </div>
        )}
      </div>
      
      <div className="booking-actions">
        <span className="booking-date">
          Booked on: {booking.bookingDate && format(new Date(booking.bookingDate), 'MMM dd, yyyy HH:mm')}
        </span>
        {booking.status === 'CONFIRMED' && (
          <button 
            onClick={() => onCancel(booking.id)}
            className="btn btn-danger"
          >
            Cancel Booking
          </button>
        )}
      </div>
    </div>
  );
}

export default BookingCard;