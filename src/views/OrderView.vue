<!-- TODO: build this screen. Use the Options API or the Composition API. -->

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { getOrderById } from '../services/orderService'

const route = useRoute()

// State
const order = ref(null)
const loading = ref(false)
const error = ref('')

// Format price
const formatPrice = (price) => {
  return Number(price || 0).toFixed(2)
}

// Get restaurant name
const restaurantName = (restaurant) => {
  if (!restaurant) return 'Unknown restaurant'

  return typeof restaurant === 'object'
    ? restaurant.name
    : restaurant
}

// Get menu item name
const menuItemName = (item) => {
  return item.name || item.menuItem?.name || 'Menu item'
}

// Get menu item price
const menuItemPrice = (item) => {
  return item.price ?? item.menuItem?.price ?? 0
}

// Get driver information
const driverName = () => {
  if (!order.value?.driver) return ''

  return typeof order.value.driver === 'object'
    ? order.value.driver.name
    : ''
}

const driverPhone = () => {
  if (!order.value?.driver || typeof order.value.driver !== 'object') {
    return ''
  }

  return order.value.driver.phone || ''
}

// Status color
const statusClass = (status) => {
  const classes = {
    pending: 'bg-yellow-100 text-yellow-800',
    preparing: 'bg-blue-100 text-blue-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  }

  return classes[status] || 'bg-gray-100 text-gray-800'
}

// Fetch order
const fetchOrder = async () => {
  loading.value = true
  error.value = ''

  try {
    const result = await getOrderById(route.params.id)
    order.value = result.data
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchOrder)
</script>

<template>
  <div class="max-w-4xl mx-auto p-5 space-y-6">

    <h1 class="text-3xl font-bold">
      Order tracking
    </h1>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-10">
      Loading order...
    </div>

    <!-- Error -->
    <div
      v-else-if="error"
      class="bg-red-100 text-red-700 p-4 rounded"
    >
      {{ error }}
    </div>

    <template v-else-if="order">

      <!-- Order information -->
      <section class="border rounded-lg p-5">

        <div class="flex justify-between items-center gap-3 flex-wrap">

          <div>
            <h2 class="text-xl font-bold">
              Order #{{ order._id }}
            </h2>

            <p class="text-gray-500 text-sm">
              {{ new Date(order.createdAt).toLocaleString() }}
            </p>
          </div>

          <span
            class="px-4 py-2 rounded-full font-semibold capitalize"
            :class="statusClass(order.status)"
          >
            {{ order.status }}
          </span>

        </div>
      </section>

      <!-- Customer information -->
      <section class="border rounded-lg p-5 space-y-3">

        <h2 class="text-xl font-bold">
          Customer information
        </h2>

        <p>
          <strong>Name:</strong>
          {{ order.customerName }}
        </p>

        <p>
          <strong>Phone:</strong>
          {{ order.customerPhone }}
        </p>

      </section>

      <!-- Restaurant -->
      <section class="border rounded-lg p-5 space-y-3">

        <h2 class="text-xl font-bold">
          Restaurant
        </h2>

        <p>
          {{ restaurantName(order.restaurant) }}
        </p>

      </section>

      <!-- Order items -->
      <section class="border rounded-lg p-5 space-y-5">

        <h2 class="text-xl font-bold">
          Order items
        </h2>

        <div
          v-for="(item, index) in order.items"
          :key="item._id || index"
          class="flex justify-between items-center gap-4 border-b pb-4"
        >

          <div>
            <h3 class="font-semibold">
              {{ menuItemName(item) }}
            </h3>

            <p class="text-gray-500 text-sm">
              ${{ formatPrice(menuItemPrice(item)) }}
              × {{ item.quantity }}
            </p>
          </div>

          <p class="font-semibold">
            ${{ formatPrice(menuItemPrice(item) * item.quantity) }}
          </p>

        </div>

        <div class="flex justify-between items-center pt-2">

          <h2 class="text-xl font-bold">
            Total
          </h2>

          <h2 class="text-xl font-bold">
            ${{ formatPrice(order.total) }}
          </h2>

        </div>

      </section>

      <!-- Driver information -->
      <section class="border rounded-lg p-5 space-y-3">

        <h2 class="text-xl font-bold">
          Driver information
        </h2>

        <div v-if="order.driver">

          <p>
            <strong>Name:</strong>
            {{ driverName() || 'Not available' }}
          </p>

          <p>
            <strong>Phone:</strong>
            {{ driverPhone() || 'Not available' }}
          </p>

        </div>

        <p v-else class="text-gray-500">
          No driver assigned yet.
        </p>

      </section>

      <!-- Navigation -->
      <div class="flex gap-3 flex-wrap">

        <RouterLink
          to="/orders"
          class="bg-gray-800 text-white px-5 py-3 rounded-lg"
        >
          My orders
        </RouterLink>

        <RouterLink
          to="/"
          class="border px-5 py-3 rounded-lg"
        >
          Browse restaurants
        </RouterLink>

      </div>

    </template>

  </div>
</template>
