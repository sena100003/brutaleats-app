<!-- TODO: build this screen. Use the Options API or the Composition API. -->

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

import { useCartStore } from '../stores/cart'
import { createOrder } from '../services/orderService'

// Pinia Cart Store
const cartStore = useCartStore()

// Router
const router = useRouter()

// Customer information
const customerName = ref('')
const customerPhone = ref('')

// Loading and error states
const loading = ref(false)
const error = ref('')
const success = ref('')

// Get restaurant information
const restaurantName = computed(() => {
  return cartStore.items[0]?.restaurantName || 'Restaurant'
})

// Check if all items belong to one restaurant
const restaurantIds = computed(() => {
  return [
    ...new Set(
      cartStore.items.map(item => {
        return typeof item.restaurant === 'object'
          ? item.restaurant?._id
          : item.restaurant
      })
    ),
  ]
})

const hasMultipleRestaurants = computed(() => {
  return restaurantIds.value.length > 1
})

// Calculate subtotal for each item
const getSubtotal = (item) => {
  return item.price * item.quantity
}

// Format price
const formatPrice = (price) => {
  return Number(price).toFixed(2)
}

// Increase quantity
const increaseQuantity = (item) => {
  cartStore.updateQuantity(
    item._id,
    item.quantity + 1
  )
}

// Decrease quantity
const decreaseQuantity = (item) => {
  if (item.quantity > 1) {
    cartStore.updateQuantity(
      item._id,
      item.quantity - 1
    )
  }
}

// Remove item
const removeItem = (id) => {
  cartStore.removeFromCart(id)
}

// Place order
const placeOrder = async () => {
  error.value = ''
  success.value = ''

  // Validate cart
  if (cartStore.items.length === 0) {
    error.value = 'Your cart is empty.'
    return
  }

  if (hasMultipleRestaurants.value) {
    error.value = 'Please order from one restaurant at a time.'
    return
  }

  // Validate customer information
  if (!customerName.value.trim() || !customerPhone.value.trim()) {
    error.value = 'Please enter your name and phone number.'
    return
  }

  // Get restaurant ID
  const restaurantValue = cartStore.items[0].restaurant

  const restaurantId =
    typeof restaurantValue === 'object'
      ? restaurantValue?._id
      : restaurantValue

  if (!restaurantId) {
    error.value = 'Restaurant information is missing.'
    return
  }

  // Prepare order data
  const orderData = {
    customerName: customerName.value.trim(),
    customerPhone: customerPhone.value.trim(),
    restaurant: restaurantId,
    items: cartStore.items.map(item => ({
      menuItem: item._id,
      quantity: item.quantity,
    })),
  }

  try {
    loading.value = true

    // Call Backend API
    const result = await createOrder(orderData)

    // Clear cart after successful order
    cartStore.clearCart()

    success.value = 'Your order has been placed successfully!'

    // Navigate to order details
    const orderId = result.data._id

    router.push(`/orders/${orderId}`)

  } catch (err) {
    error.value = err.message || 'Failed to place order.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 py-8">

    <!-- Page Title -->
    <h1 class="text-3xl font-bold mb-8">
      Cart and checkout
    </h1>

    <!-- Empty Cart -->
    <div
      v-if="cartStore.items.length === 0"
      class="text-center border rounded-lg p-10"
    >
      <h2 class="text-xl font-semibold mb-3">
        Your cart is empty
      </h2>

      <p class="text-gray-500 mb-5">
        Add some delicious food to your cart.
      </p>

      <RouterLink
        to="/"
        class="bg-gray-800 text-white px-5 py-2 rounded-lg"
      >
        Browse Restaurants
      </RouterLink>
    </div>

    <!-- Cart Content -->
    <div v-else>

      <!-- Restaurant Name -->
      <h2 class="text-xl font-bold mb-5">
        {{ restaurantName }}
      </h2>

      <!-- Restaurant Warning -->
      <div
        class="bg-yellow-100 text-yellow-800 p-3 rounded mb-6"
      >
        Please order from one restaurant at a time.
      </div>

      <!-- Multiple Restaurant Error -->
      <div
        v-if="hasMultipleRestaurants"
        class="bg-red-100 text-red-700 p-3 rounded mb-5"
      >
        Your cart contains items from multiple restaurants.
        Please remove items until only one restaurant remains.
      </div>

      <!-- Cart Items -->
      <div
        v-for="item in cartStore.items"
        :key="item._id"
        class="border-b py-6 flex flex-col sm:flex-row
        sm:items-center sm:justify-between gap-4"
      >

        <!-- Item Information -->
        <div>
          <h3 class="font-semibold text-lg">
            {{ item.name }}
          </h3>

          <p class="text-gray-500">
            ${{ formatPrice(item.price) }}
          </p>

          <p class="font-semibold mt-1">
            Subtotal: ${{ formatPrice(getSubtotal(item)) }}
          </p>
        </div>

        <!-- Quantity Controls -->
        <div class="flex items-center gap-2">

          <button
            @click="decreaseQuantity(item)"
            :disabled="item.quantity <= 1"
            class="border px-3 py-2 rounded
            disabled:opacity-40"
          >
            -
          </button>

          <span
            class="border px-4 py-2 rounded min-w-12 text-center"
          >
            {{ item.quantity }}
          </span>

          <button
            @click="increaseQuantity(item)"
            class="border px-3 py-2 rounded"
          >
            +
          </button>

          <button
            @click="removeItem(item._id)"
            class="border border-red-500 text-red-600
            px-3 py-2 rounded hover:bg-red-50"
          >
            Remove
          </button>

        </div>

      </div>

      <!-- Total -->
      <div class="flex justify-end mt-6 mb-6">
        <h2 class="text-xl font-bold">
          Estimate: ${{ formatPrice(cartStore.cartTotal) }}
        </h2>
      </div>

      <!-- Error Message -->
      <div
        v-if="error"
        class="bg-red-100 text-red-700 p-3 rounded mb-4"
      >
        {{ error }}
      </div>

      <!-- Success Message -->
      <div
        v-if="success"
        class="bg-green-100 text-green-700 p-3 rounded mb-4"
      >
        {{ success }}
      </div>

      <!-- Checkout Form -->
      <form
        @submit.prevent="placeOrder"
        class="space-y-4"
      >

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">

          <!-- Customer Name -->
          <input
            v-model="customerName"
            type="text"
            placeholder="Customer name"
            class="border rounded-lg p-3 w-full"
            required
          />

          <!-- Customer Phone -->
          <input
            v-model="customerPhone"
            type="tel"
            placeholder="Phone number"
            class="border rounded-lg p-3 w-full"
            required
          />

        </div>

        <!-- Place Order Button -->
        <button
          type="submit"
          :disabled="loading || hasMultipleRestaurants"
          class="w-full bg-gray-800 text-white
          font-semibold py-4 rounded-lg
          hover:bg-gray-700
          disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ loading ? 'Placing order...' : 'Place order' }}
        </button>

      </form>

    </div>

  </div>
</template>
