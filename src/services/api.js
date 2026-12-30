// TODO: write one function that all other services use, for example request(path, options).
// It must:
//  - add the base address from import.meta.env.VITE_API_URL
//  - send and read JSON
//  - not read a body when the status is 204
//  - throw an Error with the API's "error" message when the status is 400 or more


// Base URL from .env
const API_URL = import.meta.env.VITE_API_URL;

// Common API request function
export const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  // Do not read body when status is 204
  if (response.status === 204) {
    return null;
  }

  // Read JSON response
  const result = await response.json();

  // Handle API errors
  if (!response.ok) {
    throw new Error(result.error || 'Something went wrong');
  }

  return result;
};
