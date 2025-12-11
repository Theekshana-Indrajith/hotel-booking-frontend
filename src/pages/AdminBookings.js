import React, { useState, useEffect } from 'react';
import { bookingApi } from '../services/api';
import { format } from 'date-fns';

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchEmail, setSearchEmail] = useState('');
  const [filteredBookings, setFilteredBookings] = useState([]);

  useEffect(() => {
    fetchAllBookings();
  }, []);

  const fetchAllBookings = async () => {
    try {
      const response = await bookingApi.getAllBookings();
      setBookings(response.data);
      setFilteredBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchEmail.trim()) {
      setFilteredBookings(bookings);
    } else {
      const filtered = bookings.filter(booking =>
        booking.guestEmail.toLowerCase().includes(searchEmail.toLowerCase())
      );
      setFilteredBookings(filtered);
    }
  };

  const handleCancelBooking = async (id) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await bookingApi.cancelBooking(id);
        setBookings(bookings.map(booking => 
          booking.id === id 
            ? { ...booking, status: 'CANCELLED' }
            : booking
        ));
        setFilteredBookings(filteredBookings.map(booking => 
          booking.id === id 
            ? { ...booking, status: 'CANCELLED' }
            : booking
        ));
        alert('Booking cancelled successfully');
      } catch (error) {
        console.error('Error cancelling booking:', error);
        alert('Error cancelling booking');
      }
    }
  };

  const handleDeleteBooking = async (id) => {
    if (window.confirm('Are you sure you want to delete this booking? This cannot be undone.')) {
      try {
        await bookingApi.deleteBooking(id);
        setBookings(bookings.filter(booking => booking.id !== id));
        setFilteredBookings(filteredBookings.filter(booking => booking.id !== id));
        alert('Booking deleted successfully');
      } catch (error) {
        console.error('Error deleting booking:', error);
        alert('Error deleting booking');
      }
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      CONFIRMED: 'success',
      CANCELLED: 'danger',
      PENDING: 'warning',
      COMPLETED: 'info'
    };
    return colors[status] || 'secondary';
  };

  if (loading) {
    return (
      <div className="admin-bookings">
        <div className="container">
          <div className="loading">Loading bookings...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-bookings">
      <div className="container">
        <h1>Manage Bookings</h1>
        
        <div className="admin-tools">
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="email"
              placeholder="Search by guest email..."
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              className="form-control"
            />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            <button 
              type="button" 
              onClick={() => {
                setSearchEmail('');
                setFilteredBookings(bookings);
              }}
              className="btn btn-secondary"
            >
              Clear
            </button>
          </form>
        </div>
        
        <div className="bookings-count">
          Total Bookings: {filteredBookings.length}
        </div>
        
        <div className="bookings-table-container">
          <table className="bookings-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Guest</th>
                <th>Email</th>
                <th>Room</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Guests</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map(booking => (
                <tr key={booking.id}>
                  <td>{booking.id}</td>
                  <td>{booking.guestName}</td>
                  <td>{booking.guestEmail}</td>
                  <td>Room {booking.room?.roomNumber}</td>
                  <td>
                    {booking.checkInDate && 
                      format(new Date(booking.checkInDate), 'MMM dd, yyyy')}
                  </td>
                  <td>
                    {booking.checkOutDate && 
                      format(new Date(booking.checkOutDate), 'MMM dd, yyyy')}
                  </td>
                  <td>{booking.numberOfGuests}</td>
                  <td>${booking.totalPrice}</td>
                  <td>
                    <span className={`status-badge badge-${getStatusBadge(booking.status)}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        disabled={booking.status === 'CANCELLED'}
                        className="btn btn-sm btn-warning"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleDeleteBooking(booking.id)}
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
          
          {filteredBookings.length === 0 && (
            <div className="no-results">
              <p>No bookings found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminBookings;