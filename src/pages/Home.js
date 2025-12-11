import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { roomApi } from '../services/api';
import RoomCard from '../components/RoomCard';
import './Home.css';

function Home() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await roomApi.getAvailableRooms();
      setRooms(response.data.slice(0, 3)); // Show only 3 featured rooms
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to Luxury Hotel</h1>
          <p>Experience world-class hospitality and comfort</p>
          <Link to="/rooms" className="btn btn-primary btn-lg">
            Book Your Stay
          </Link>
        </div>
      </section>

      <section className="featured-rooms">
        <div className="container">
          <h2>Featured Rooms</h2>
          
          {loading ? (
            <div className="loading">Loading rooms...</div>
          ) : (
            <div className="rooms-grid">
              {rooms.map(room => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}
          
          <div className="text-center">
            <Link to="/rooms" className="btn btn-secondary">
              View All Rooms
            </Link>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <div className="features-grid">
            <div className="feature">
              <h3>🛌 Comfort</h3>
              <p>Premium bedding and spacious rooms</p>
            </div>
            <div className="feature">
              <h3>🍽️ Dining</h3>
              <p>World-class restaurants and room service</p>
            </div>
            <div className="feature">
              <h3>🏊 Amenities</h3>
              <p>Pool, spa, and fitness center</p>
            </div>
            <div className="feature">
              <h3>📞 Support</h3>
              <p>24/7 concierge service</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;