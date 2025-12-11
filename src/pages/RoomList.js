import React, { useState, useEffect } from 'react';
import { roomApi } from '../services/api';
import RoomCard from '../components/RoomCard';
import SearchFilter from '../components/SearchFilter';
import './RoomList.css';

function RoomList() {
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState({
    roomType: '',
    maxPrice: '',
    minGuests: ''
  });

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await roomApi.getAllRooms();
      setRooms(response.data);
      setFilteredRooms(response.data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchParams.roomType) params.roomType = searchParams.roomType;
      if (searchParams.maxPrice) params.maxPrice = parseFloat(searchParams.maxPrice);
      if (searchParams.minGuests) params.minGuests = parseInt(searchParams.minGuests);
      
      const response = await roomApi.searchRooms(params);
      setFilteredRooms(response.data);
    } catch (error) {
      console.error('Error searching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSearchParams({
      roomType: '',
      maxPrice: '',
      minGuests: ''
    });
    setFilteredRooms(rooms);
  };

  return (
    <div className="room-list">
      <div className="container">
        <h1>Our Rooms</h1>
        
        <SearchFilter
          searchParams={searchParams}
          setSearchParams={setSearchParams}
          onSearch={handleSearch}
          onReset={handleReset}
        />
        
        {loading ? (
          <div className="loading">Loading rooms...</div>
        ) : (
          <>
            <div className="rooms-count">
              Showing {filteredRooms.length} rooms
            </div>
            
            <div className="rooms-grid">
              {filteredRooms.map(room => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
            
            {filteredRooms.length === 0 && (
              <div className="no-results">
                <h3>No rooms found</h3>
                <p>Try adjusting your search criteria</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default RoomList;