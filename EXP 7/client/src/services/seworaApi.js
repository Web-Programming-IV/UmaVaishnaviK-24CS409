import api from './authService';

export const getTailors = async (params = {}) => {
  const response = await api.get('/tailors', { params });
  return response.data;
};

export const getTailorById = async (id) => {
  const response = await api.get(`/tailors/${id}`);
  return response.data;
};

export const getTailorAvailability = async (id, hours = 3) => {
  const response = await api.get(`/tailors/${id}/availability`, {
    params: { hours },
  });
  return response.data;
};

export const getServices = async (params = {}) => {
  const response = await api.get('/services', { params });
  return response.data;
};

export const createService = async (payload) => {
  const response = await api.post('/services', payload);
  return response.data;
};

export const updateService = async (id, payload) => {
  const response = await api.put(`/services/${id}`, payload);
  return response.data;
};

export const deleteService = async (id) => {
  const response = await api.delete(`/services/${id}`);
  return response.data;
};

export const getBookings = async (params = {}) => {
  const response = await api.get('/bookings', { params });
  return response.data;
};

export const getBookingById = async (id) => {
  const response = await api.get(`/bookings/${id}`);
  return response.data;
};

export const createBooking = async (payload) => {
  const response = await api.post('/bookings', payload);
  return response.data;
};

export const updateBooking = async (id, payload) => {
  const response = await api.put(`/bookings/${id}`, payload);
  return response.data;
};

export const getMeasurements = async () => {
  const response = await api.get('/measurements');
  return response.data;
};

export const createMeasurement = async (payload) => {
  const response = await api.post('/measurements', payload);
  return response.data;
};

export const updateMeasurement = async (id, payload) => {
  const response = await api.put(`/measurements/${id}`, payload);
  return response.data;
};

export const deleteMeasurement = async (id) => {
  const response = await api.delete(`/measurements/${id}`);
  return response.data;
};
