import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Room APIs
export const roomApi = {
  getAllRooms: () => api.get('/rooms'),
  getAvailableRooms: () => api.get('/rooms/available'),
  getRoomById: (id) => api.get(`/rooms/${id}`),
  createRoom: (room) => api.post('/rooms', room),
  updateRoom: (id, room) => api.put(`/rooms/${id}`, room),
  deleteRoom: (id) => api.delete(`/rooms/${id}`),
  searchRooms: (params) => api.get('/rooms/search', { params }),
  getAvailableRoomsBetweenDates: (checkIn, checkOut) => 
    api.get('/rooms/availability', { params: { checkIn, checkOut } }),
  getRoomsByType: (type) => api.get(`/rooms/type/${type}`),
};

// Booking APIs - UPDATED
export const bookingApi = {
  getAllBookings: () => api.get('/bookings'),
  getBookingById: (id) => api.get(`/bookings/${id}`),
  getBookingsByEmail: (email) => api.get(`/bookings/email/${email}`),
  getBookingsByUserId: (userId) => api.get(`/bookings/user/${userId}`), // ADD THIS
  createBooking: (bookingData) => api.post('/bookings', bookingData), // UPDATED
  updateBooking: (id, booking) => api.put(`/bookings/${id}`, booking),
  cancelBooking: (id) => api.put(`/bookings/${id}/cancel`),
  deleteBooking: (id) => api.delete(`/bookings/${id}`),
  checkAvailability: (roomId, checkIn, checkOut) =>
    api.get('/bookings/check-availability', { params: { roomId, checkIn, checkOut } }),
};

// Auth APIs
export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  checkEmail: (email) => api.get(`/auth/check-email/${email}`),
  checkUsername: (username) => api.get(`/auth/check-username/${username}`),
  getUserBookings: (userId) => api.get(`/auth/${userId}/bookings`), // ADD THIS
};