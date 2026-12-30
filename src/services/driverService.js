// TODO: one function for each request of this resource (endpoints 21-24).
// Import common API request function
import { request } from './api';

// Endpoint 21: Get all drivers
export const getDrivers = () => {
  return request('/api/drivers');
};

// Endpoint 22: Create a new driver
export const createDriver = (driverData) => {
  return request('/api/drivers', {
    method: 'POST',
    body: JSON.stringify(driverData),
  });
};

// Endpoint 23: Update driver
export const updateDriver = (id, driverData) => {
  return request(`/api/drivers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(driverData),
  });
};

// Endpoint 24: Delete driver
export const deleteDriver = (id) => {
  return request(`/api/drivers/${id}`, {
    method: 'DELETE',
  });
};