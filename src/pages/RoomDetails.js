import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { roomApi } from '../services/api';

function RoomDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRoom();
  }, [id]);

  const fetchRoom = async () => {
    try {
      const response = await roomApi.getRoomById(id);
      setRoom(response.data);
    } catch (error) {
      setError('Room not found');
      console.error('Error fetching room:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="room-details-page">
        <div className="container">
          <div className="loading">Loading room details...</div>
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="room-details-page">
        <div className="container">
          <div className="error">{error || 'Room not found'}</div>
          <Link to="/rooms" className="btn btn-primary">
            Back to Rooms
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="room-details-page">
      <div className="container">
        <div className="room-details-container">
          <div className="room-gallery">
            <img 
              src={room.imageUrl || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304'} 
              alt={room.roomNumber}
              className="main-image"
            />
          </div>
          
          <div className="room-info">
            <h1>Room {room.roomNumber}</h1>
            <div className="room-meta">
              <span className="room-type">{room.roomType}</span>
              <span className="room-price">${room.pricePerNight}/night</span>
              <span className={`availability ${room.isAvailable ? 'available' : 'unavailable'}`}>
                {room.isAvailable ? 'Available' : 'Not Available'}
              </span>
            </div>
            
            <div className="room-description">
              <h3>Description</h3>
              <p>{room.description}</p>
            </div>
            
            <div className="room-specs">
              <div className="spec">
                <span className="spec-label">Max Guests:</span>
                <span className="spec-value">{room.maxGuests}</span>
              </div>
              <div className="spec">
                <span className="spec-label">Room Number:</span>
                <span className="spec-value">{room.roomNumber}</span>
              </div>
            </div>
            
            <div className="room-amenities">
              <h3>Amenities</h3>
              <div className="amenities-list">
                {room.amenities?.map((amenity, index) => (
                  <div key={index} className="amenity-item">
                    <span className="amenity-icon">✓</span>
                    <span className="amenity-name">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="room-actions">
              <Link to={`/book/${room.id}`} className="btn btn-primary btn-lg">
                Book This Room
              </Link>
              <Link to="/rooms" className="btn btn-secondary">
                Back to Rooms
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RoomDetails;