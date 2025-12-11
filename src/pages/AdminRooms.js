import React, { useState, useEffect } from 'react';
import { roomApi } from '../services/api';
import './AdminRooms.css';

function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({
    roomNumber: '',
    roomType: 'SINGLE',
    pricePerNight: '',
    description: '',
    maxGuests: 1,
    isAvailable: true,
    amenities: '',
    imageUrl: ''
  });

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await roomApi.getAllRooms();
      setRooms(response.data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const roomData = {
      ...formData,
      pricePerNight: parseFloat(formData.pricePerNight),
      maxGuests: parseInt(formData.maxGuests),
      amenities: formData.amenities.split(',').map(a => a.trim()).filter(a => a)
    };

    try {
      if (editingRoom) {
        await roomApi.updateRoom(editingRoom.id, roomData);
        alert('Room updated successfully');
      } else {
        await roomApi.createRoom(roomData);
        alert('Room created successfully');
      }
      
      resetForm();
      fetchRooms();
    } catch (error) {
      console.error('Error saving room:', error);
      alert('Error saving room');
    }
  };

  const handleEdit = (room) => {
    setEditingRoom(room);
    setFormData({
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      pricePerNight: room.pricePerNight.toString(),
      description: room.description,
      maxGuests: room.maxGuests,
      isAvailable: room.isAvailable,
      amenities: room.amenities?.join(', ') || '',
      imageUrl: room.imageUrl || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this room?')) {
      try {
        await roomApi.deleteRoom(id);
        alert('Room deleted successfully');
        fetchRooms();
      } catch (error) {
        console.error('Error deleting room:', error);
        alert('Error deleting room');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      roomNumber: '',
      roomType: 'SINGLE',
      pricePerNight: '',
      description: '',
      maxGuests: 1,
      isAvailable: true,
      amenities: '',
      imageUrl: ''
    });
    setEditingRoom(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="loading">Loading rooms...</div>;
  }

  return (
    <div className="admin-rooms">
      <div className="container">
        <div className="admin-header">
          <h1>Manage Rooms</h1>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
          >
            {showForm ? 'Cancel' : 'Add New Room'}
          </button>
        </div>

        {showForm && (
          <div className="room-form-card">
            <h2>{editingRoom ? 'Edit Room' : 'Add New Room'}</h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Room Number *</label>
                  <input
                    type="text"
                    name="roomNumber"
                    value={formData.roomNumber}
                    onChange={handleInputChange}
                    required
                    className="form-control"
                  />
                </div>
                
                <div className="form-group">
                  <label>Room Type *</label>
                  <select
                    name="roomType"
                    value={formData.roomType}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                  >
                    <option value="SINGLE">Single</option>
                    <option value="DOUBLE">Double</option>
                    <option value="SUITE">Suite</option>
                    <option value="DELUXE">Deluxe</option>
                  </select>
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Price per Night ($) *</label>
                  <input
                    type="number"
                    name="pricePerNight"
                    value={formData.pricePerNight}
                    onChange={handleInputChange}
                    required
                    className="form-control"
                    min="1"
                    step="0.01"
                  />
                </div>
                
                <div className="form-group">
                  <label>Max Guests *</label>
                  <input
                    type="number"
                    name="maxGuests"
                    value={formData.maxGuests}
                    onChange={handleInputChange}
                    required
                    className="form-control"
                    min="1"
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="form-control"
                  rows="3"
                />
              </div>
              
              <div className="form-group">
                <label>Amenities (comma-separated)</label>
                <input
                  type="text"
                  name="amenities"
                  value={formData.amenities}
                  onChange={handleInputChange}
                  className="form-control"
                  placeholder="WiFi, TV, AC, Breakfast"
                />
              </div>
              
              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="url"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                  className="form-control"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              
              <div className="form-group checkbox">
                <label>
                  <input
                    type="checkbox"
                    name="isAvailable"
                    checked={formData.isAvailable}
                    onChange={handleInputChange}
                  />
                  Available for booking
                </label>
              </div>
              
              <div className="form-actions">
                <button type="submit" className="btn btn-success">
                  {editingRoom ? 'Update Room' : 'Create Room'}
                </button>
                <button 
                  type="button" 
                  onClick={resetForm}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="rooms-table-container">
          <table className="rooms-table">
            <thead>
              <tr>
                <th>Room #</th>
                <th>Type</th>
                <th>Price</th>
                <th>Guests</th>
                <th>Status</th>
                <th>Amenities</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map(room => (
                <tr key={room.id}>
                  <td>{room.roomNumber}</td>
                  <td>{room.roomType}</td>
                  <td>${room.pricePerNight}</td>
                  <td>{room.maxGuests}</td>
                  <td>
                    <span className={`status-badge ${room.isAvailable ? 'available' : 'unavailable'}`}>
                      {room.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </td>
                  <td>
                    <div className="amenities-preview">
                      {room.amenities?.slice(0, 2).join(', ')}
                      {room.amenities?.length > 2 && '...'}
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        onClick={() => handleEdit(room)}
                        className="btn btn-sm btn-primary"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(room.id)}
                        className="btn btn-sm btn-danger"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminRooms;