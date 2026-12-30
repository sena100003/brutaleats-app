<!-- TODO: build this screen. Use the Options API or the Composition API. -->

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

import {
  getOrders,
  updateOrderStatus,
  deleteOrder,
  assignDriver as assignDriverToOrder,
} from '../services/orderService'

import { getDrivers } from '../services/driverService'
import { getRestaurants } from '../services/restaurantService'

// Store data
const orders = ref([])
const drivers = ref([])
const restaurants = ref([])

// Loading and messages
const loading = ref(false)
const error = ref('')
const success = ref('')

// Filters
const statusFilter = ref('')
const restaurantFilter = ref('')

// Pagination
const currentPage = ref(1)
const pageSize = 5

// Fetch orders, drivers and restaurants
const fetchData = async () => {
  loading.value = true
  error.value = ''

  try {
    const [orderResult, driverResult, restaurantResult] =
      await Promise.all([
        getOrders(),
        getDrivers(),
        getRestaurants({ limit: 100 }),
      ])

    orders.value = (orderResult.data || []).map(order => ({
      ...order,
      selectedDriverId: '',
    }))

    drivers.value = driverResult.data || []
    restaurants.value = restaurantResult.data || []

  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// Filter orders by status and restaurant
const filteredOrders = computed(() => {
  return orders.value.filter(order => {
    const matchStatus =
      !statusFilter.value ||
      order.status === statusFilter.value

    const orderRestaurantId =
      order.restaurant?._id || order.restaurant

    const matchRestaurant =
      !restaurantFilter.value ||
      String(orderRestaurantId) === restaurantFilter.value

    return matchStatus && matchRestaurant
  })
})

// Calculate total pages
const totalPages = computed(() => {
  return Math.max(
    1,
    Math.ceil(filteredOrders.value.length / pageSize)
  )
})

// Get orders for current page
const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * pageSize

  return filteredOrders.value.slice(
    start,
    start + pageSize
  )
})

// Reset page when filters change
watch([statusFilter, restaurantFilter], () => {
  currentPage.value = 1
})

// Go to previous page
const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

// Go to next page
const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

// Assign driver
const assignDriver = async (order) => {
  if (!order.selectedDriverId) {
    error.value = 'Please select a driver.'
    return
  }

  error.value = ''
  success.value = ''

  try {
    await assignDriverToOrder(
      order._id,
      order.selectedDriverId
    )

    await fetchData()

    success.value = 'Driver assigned successfully!'

  } catch (err) {
    error.value = err.message
  }
}

// Update order status
const changeStatus = async (order, status) => {
  error.value = ''
  success.value = ''

  try {
    await updateOrderStatus(order._id, status)

    await fetchData()

    success.value = 'Order status updated successfully!'

  } catch (err) {
    error.value = err.message
  }
}

// Delete order
const removeOrder = async (order) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this order?'
  )

  if (!confirmed) return

  error.value = ''
  success.value = ''

  try {
    await deleteOrder(order._id)

    await fetchData()

    success.value = 'Order deleted successfully!'

  } catch (err) {
    error.value = err.message
  }
}

// Format price
const formatPrice = (price) => {
  return `$${Number(price || 0).toFixed(2)}`
}

// Format date
const formatDate = (date) => {
  if (!date) return 'N/A'

  return new Date(date).toLocaleString()
}

// Status badge colors
const statusClass = (status) => {
  const styles = {
    pending: 'bg-yellow-100 text-yellow-800',
    preparing: 'bg-blue-100 text-blue-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  }

  return styles[status] || 'bg-gray-100 text-gray-800'
}

// Load data when page opens
onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 p-6">
    <div class="mx-auto max-w-6xl">

      <!-- Header -->
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold text-slate-800">
            Order Desk
          </h1>

          <p class="mt-1 text-sm text-slate-500">
            Manage customer orders and assign drivers.
          </p>
        </div>

        <button
          @click="fetchData"
          :disabled="loading"
          class="rounded-lg bg-slate-800 px-4 py-2 text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {{ loading ? 'Loading...' : 'Refresh' }}
        </button>
      </div>

      <!-- Success -->
      <div
        v-if="success"
        class="mb-4 rounded-lg bg-green-100 p-3 text-green-700"
      >
        {{ success }}
      </div>

      <!-- Error -->
      <div
        v-if="error"
        class="mb-4 rounded-lg bg-red-100 p-3 text-red-700"
      >
        {{ error }}
      </div>

      <!-- Filters -->
      <div class="mb-5 flex flex-wrap gap-3">

        <!-- Status Filter -->
        <select
          v-model="statusFilter"
          class="rounded-lg border border-slate-300 bg-white px-4 py-2"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="preparing">Preparing</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <!-- Restaurant Filter -->
        <select
          v-model="restaurantFilter"
          class="rounded-lg border border-slate-300 bg-white px-4 py-2"
        >
          <option value="">All restaurants</option>

          <option
            v-for="restaurant in restaurants"
            :key="restaurant._id"
            :value="restaurant._id"
          >
            {{ restaurant.name }}
          </option>
        </select>

      </div>

      <!-- Loading -->
      <div
        v-if="loading && orders.length === 0"
        class="rounded-xl bg-white p-8 text-center text-slate-500"
      >
        Loading orders...
      </div>

      <!-- Empty -->
      <div
        v-else-if="filteredOrders.length === 0"
        class="rounded-xl bg-white p-8 text-center text-slate-500"
      >
        No orders found.
      </div>

      <!-- Orders -->
      <div v-else class="space-y-4">

        <div
          v-for="order in paginatedOrders"
          :key="order._id"
          class="rounded-xl bg-white p-5 shadow-sm"
        >

          <!-- Order Information -->
          <div class="mb-4 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 class="font-bold text-slate-800">
                {{ order.customerName }}
                ·
                {{ order.restaurant?.name || 'Unknown Restaurant' }}
                ·
                {{ formatPrice(order.total) }}
              </h2>

              <p class="mt-1 text-sm text-slate-500">
                {{ formatDate(order.createdAt) }}
                ·
                {{ order.customerPhone }}
              </p>
            </div>

            <span
              class="rounded-full px-3 py-1 text-sm font-semibold capitalize"
              :class="statusClass(order.status)"
            >
              {{ order.status }}
            </span>

          </div>

          <!-- Order Items -->
          <div class="mb-4 space-y-1 border-t border-slate-100 pt-3">

            <div
              v-for="(item, index) in order.items"
              :key="index"
              class="flex justify-between text-sm"
            >
              <span class="text-slate-600">
                {{ item.name || item.menuItem?.name || 'Menu Item' }}
                × {{ item.quantity }}
              </span>

              <span class="font-medium text-slate-800">
                {{ formatPrice(item.price * item.quantity) }}
              </span>
            </div>

          </div>

          <!-- Driver -->
          <div class="mb-4 border-t border-slate-100 pt-3">

            <div v-if="order.driver" class="mb-3 text-sm text-green-700">
              Driver:
              {{ order.driver.name || 'Driver assigned' }}

              <span v-if="order.driver.phone">
                · {{ order.driver.phone }}
              </span>
            </div>

            <div
              v-if="!order.driver && ['pending', 'preparing'].includes(order.status)"
              class="flex flex-wrap gap-2"
            >

              <select
                v-model="order.selectedDriverId"
                class="rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="">Driver</option>

                <option
                  v-for="driver in drivers.filter(d => d.isAvailable)"
                  :key="driver._id"
                  :value="driver._id"
                >
                  {{ driver.name }}
                </option>
              </select>

              <button
                @click="assignDriver(order)"
                :disabled="!order.selectedDriverId"
                class="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-100 disabled:opacity-50"
              >
                Assign
              </button>

            </div>

            <p
              v-if="!order.driver && ['pending', 'preparing'].includes(order.status) && drivers.filter(d => d.isAvailable).length === 0"
              class="text-sm text-orange-600"
            >
              No available drivers.
            </p>

          </div>

          <!-- Actions -->
          <div class="flex flex-wrap gap-2 border-t border-slate-100 pt-3">

            <button
              v-if="order.status === 'pending'"
              @click="changeStatus(order, 'preparing')"
              class="rounded-lg bg-slate-700 px-4 py-2 text-sm text-white hover:bg-slate-800"
            >
              Prepare
            </button>

            <button
              v-if="order.status === 'preparing'"
              @click="changeStatus(order, 'delivered')"
              class="rounded-lg bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700"
            >
              Delivered
            </button>

            <button
              v-if="order.status === 'pending'"
              @click="changeStatus(order, 'cancelled')"
              class="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              v-if="['pending', 'cancelled'].includes(order.status)"
              @click="removeOrder(order)"
              class="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              Delete
            </button>

          </div>

        </div>

      </div>

      <!-- Pagination -->
      <div
        v-if="filteredOrders.length > 0"
        class="mt-6 flex flex-wrap items-center justify-center gap-4"
      >

        <button
          @click="previousPage"
          :disabled="currentPage === 1"
          class="rounded-lg border border-slate-300 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          ← Previous
        </button>

        <span class="text-sm text-slate-600">
          Page {{ currentPage }} of {{ totalPages }}
        </span>

        <button
          @click="nextPage"
          :disabled="currentPage >= totalPages"
          class="rounded-lg border border-slate-300 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next →
        </button>

      </div>

    </div>
  </div>
</template>

