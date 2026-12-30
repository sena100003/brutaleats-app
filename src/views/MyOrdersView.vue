<!-- TODO: build this screen. Use the Options API or the Composition API. -->

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { getOrders } from '../services/orderService'

const orders = ref([])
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

// Fetch all orders
const fetchOrders = async () => {
  loading.value = true
  error.value = ''

  try {
    const result = await getOrders()

    orders.value = result.data || []
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchOrders)
</script>

<template>
  <div class="max-w-4xl mx-auto p-5 space-y-6">

    <h1 class="text-3xl font-bold">
      My orders
    </h1>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-10">
      Loading orders...
    </div>

    <!-- Error -->
    <div
      v-else-if="error"
      class="bg-red-100 text-red-700 p-4 rounded"
    >
      {{ error }}
    </div>

    <!-- Empty -->
    <div
      v-else-if="orders.length === 0"
      class="text-center py-10 text-gray-500"
    >
      You have no orders yet.
    </div>

    <!-- Orders -->
    <div
      v-for="order in orders"
      :key="order._id"
      class="border rounded-xl p-6 space-y-4"
    >

      <!-- Order header -->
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

      <hr />

      <!-- Order details -->
      <div class="space-y-3">

        <p>
          <strong>Customer:</strong>
          {{ order.customerName }}
        </p>

        <p>
          <strong>Restaurant:</strong>
          {{ restaurantName(order.restaurant) }}
        </p>

        <p>
          <strong>Items:</strong>
          {{ order.items?.length || 0 }} items
        </p>

        <p class="font-bold">
          Total: ${{ formatPrice(order.total) }}
        </p>

      </div>

      <!-- Track order -->
      <RouterLink
        :to="`/orders/${order._id}`"
        class="inline-block bg-gray-800 text-white px-5 py-3 rounded-lg hover:bg-gray-700"
      >
        Track Order
      </RouterLink>

    </div>

  </div>
</template>
