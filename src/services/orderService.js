// TODO: one function for each request of this resource (endpoints 11-15 and 25).

import { request } from './api'

// Endpoint 11: Create a new order
export const createOrder = (orderData) =>
  request('/api/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  })

// Endpoint 12: Get all orders
export const getOrders = () =>
  request('/api/orders')

// Endpoint 13: Get one order by ID
export const getOrderById = (id) =>
  request(`/api/orders/${id}`)

// Endpoint 14: Update order status
export const updateOrderStatus = (id, status) =>
  request(`/api/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

// Endpoint 15: Delete an order
export const deleteOrder = (id) =>
  request(`/api/orders/${id}`, {
    method: 'DELETE',
  })

// Endpoint 25: Assign a driver to an order
export const assignDriver = (id, driverId) =>
  request(`/api/orders/${id}/driver`, {
    method: 'PATCH',
    body: JSON.stringify({ driver: driverId }),
  })
