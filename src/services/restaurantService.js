// TODO: one function for each request of this resource (endpoints 1-5).

// Import common API request function
import { request } from './api';

// Endpoint 1: Get all restaurants
export const getRestaurants = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return request(`/api/restaurants${query ? `?${query}` : ''}`);
};

// Endpoint 2: Get restaurant by ID
export const getRestaurantById = (id) => {
  return request(`/api/restaurants/${id}`);
};

// Endpoint 3: Create restaurant
export const createRestaurant = (restaurantData) => {
  return request('/api/restaurants', {
    method: 'POST',
    body: JSON.stringify(restaurantData),
  });
};

// Endpoint 4: Update restaurant
export const updateRestaurant = (id, restaurantData) => {
  return request(`/api/restaurants/${id}`, {
    method: 'PUT',
    body: JSON.stringify(restaurantData),
  });
};

// Endpoint 5: Delete restaurant
export const deleteRestaurant = (id) => {
  return request(`/api/restaurants/${id}`, {
    method: 'DELETE',
  });
};
