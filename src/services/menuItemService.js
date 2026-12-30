// TODO: one function for each request of this resource (endpoints 6-10).

// Import common API request function
import { request } from './api';

// Endpoint 6: Get all menu items
export const getMenuItems = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return request(`/api/menu-items${query ? `?${query}` : ''}`);
};

// Endpoint 7: Get menu item by ID
export const getMenuItemById = (id) => {
  return request(`/api/menu-items/${id}`);
};

// Endpoint 8: Create menu item
export const createMenuItem = (menuItemData) => {
  return request('/api/menu-items', {
    method: 'POST',
    body: JSON.stringify(menuItemData),
  });
};

// Endpoint 9: Update menu item
export const updateMenuItem = (id, menuItemData) => {
  return request(`/api/menu-items/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(menuItemData),
  });
};

// Endpoint 10: Delete menu item
export const deleteMenuItem = (id) => {
  return request(`/api/menu-items/${id}`, {
    method: 'DELETE',
  });
};
