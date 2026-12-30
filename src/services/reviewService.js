// TODO: one function for each request of this resource (endpoints 16-20).

// Import common API request function
import { request } from './api';

// Endpoint 16: Get all reviews of a restaurant
export const getRestaurantReviews = (restaurantId, params = {}) => {
  const query = new URLSearchParams(params).toString();

  return request(
    `/api/restaurants/${restaurantId}/reviews${query ? `?${query}` : ''}`
  );
};

// Endpoint 17: Create a new review
export const createReview = (restaurantId, reviewData) => {
  return request(`/api/restaurants/${restaurantId}/reviews`, {
    method: 'POST',
    body: JSON.stringify(reviewData),
  });
};

// Endpoint 18: Get one review by ID
export const getReviewById = (id) => {
  return request(`/api/reviews/${id}`);
};

// Endpoint 19: Update an existing review
export const updateReview = (id, reviewData) => {
  return request(`/api/reviews/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(reviewData),
  });
};

// Endpoint 20: Delete a review
export const deleteReview = (id) => {
  return request(`/api/reviews/${id}`, {
    method: 'DELETE',
  });
};
