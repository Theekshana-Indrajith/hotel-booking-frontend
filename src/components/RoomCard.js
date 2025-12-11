import React from 'react';
import { Link } from 'react-router-dom';
import './RoomCard.css';

function RoomCard({ room }) {
  return (
    <div className="room-card">
      <img 
        src={room.imageUrl || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304'} 
        alt={room.roomNumber}
        className="room-image"
      />
      
      <div className="room-info">
        <h3>Room {room.roomNumber}</h3>
        <span className="room-type">{room.roomType}</span>
        
        <div className="room-details">
          <p>{room.description}</p>
          
          <div className="room-features">
            <span>👤 Max {room.maxGuests} Guests</span>
            <span>💰 ${room.pricePerNight}/night</span>
          </div>
          
          <div className="amenities">
            {room.amenities?.slice(0, 3).map((amenity, index) => (
              <span key={index} className="amenity-tag">{amenity}</span>
            ))}
          </div>
        </div>
        
        <div className="room-actions">
          <Link to={`/room/${room.id}`} className="btn btn-primary">
            View Details
          </Link>
          <Link to={`/book/${room.id}`} className="btn btn-success">
            Book Now
          </Link>
        </div>
      </div>
    </div>
  );
}

export default RoomCard;