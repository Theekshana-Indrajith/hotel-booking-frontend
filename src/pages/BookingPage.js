import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { roomApi } from '../services/api';
import BookingForm from '../components/BookingForm';
import './BookingPage.css';

function BookingPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRoom();
  }, [roomId]);

  const fetchRoom = async () => {
    try {
      const response = await roomApi.getRoomById(roomId);
      setRoom(response.data);
    } catch (error) {
      setError('Room not found');
      console.error('Error fetching room:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingSuccess = () => {
    navigate('/my-bookings');
  };

  if (loading) {
    return (
      <div className="booking-page">
        <div className="container">
          <div className="loading">Loading room details...</div>
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="booking-page">
        <div className="container">
          <div className="error">{error || 'Room not found'}</div>
          <button onClick={() => navigate('/rooms')} className="btn btn-primary">
            Back to Rooms
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="container">
        <div className="booking-layout">
          <div className="room-details-section">
            <h2>Room {room.roomNumber} - {room.roomType}</h2>
            
            <img 
              src={room.imageUrl || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304'} 
              alt={room.roomNumber}
              className="room-detail-image"
            />
            
            <div className="room-info-card">
              <h4>Room Information</h4>
              <p><strong>Type:</strong> {room.roomType}</p>
              <p><strong>Price:</strong> ${room.pricePerNight} per night</p>
              <p><strong>Capacity:</strong> {room.maxGuests} guests maximum</p>
              <p><strong>Description:</strong> {room.description}</p>
              
              <div className="amenities-list">
                <h5>Amenities:</h5>
                <div className="amenities-grid">
                  {room.amenities?.map((amenity, index) => (
                    <span key={index} className="amenity-tag">{amenity}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          <div className="booking-form-section">
            <BookingForm room={room} onSuccess={handleBookingSuccess} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingPage;