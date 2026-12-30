<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'

import { getRestaurantById } from '../services/restaurantService'
import { getMenuItems } from '../services/menuItemService'
import {
  getRestaurantReviews,
  createReview,
} from '../services/reviewService'

import { useCartStore } from '../stores/cart'

// Get restaurant ID from URL
const route = useRoute()

// Pinia Cart Store
const cartStore = useCartStore()

// State
const restaurant = ref(null)
const menuItems = ref([])
const reviews = ref([])

const loading = ref(false)
const error = ref('')
const reviewError = ref('')
const successMessage = ref('')

// Review form
const customerName = ref('')
const rating = ref(5)
const comment = ref('')
const submittingReview = ref(false)

// Format price
const formatPrice = (price) => {
  return Number(price).toFixed(2)
}

// Fetch restaurant information
const fetchRestaurant = async () => {
  try {
    const result = await getRestaurantById(route.params.id)
    restaurant.value = result.data
  } catch (err) {
    error.value = err.message
  }
}

// Fetch menu items of this restaurant
const fetchMenuItems = async () => {
  try {
    const result = await getMenuItems({
      restaurant: route.params.id,
      page: 1,
      limit: 100,
    })

    menuItems.value = result.data || result.docs || []
  } catch (err) {
    error.value = err.message
  }
}

// Fetch restaurant reviews
const fetchReviews = async () => {
  try {
    const result = await getRestaurantReviews(
      route.params.id,
      {
        page: 1,
        limit: 10,
      }
    )

    reviews.value = result.data || []
  } catch (err) {
    reviewError.value = err.message
  }
}

// Add menu item to cart
const addToCart = (item) => {
  cartStore.addToCart({
    ...item,
    restaurantName: restaurant.value.name,
  })

  successMessage.value = `${item.name} added to cart!`

  setTimeout(() => {
    successMessage.value = ''
  }, 2500)
}

// Submit a new review
const submitReview = async () => {
  reviewError.value = ''

  if (!customerName.value.trim()) {
    reviewError.value = 'Please enter your name'
    return
  }

  if (!rating.value || rating.value < 1 || rating.value > 5) {
    reviewError.value = 'Please select a rating from 1 to 5'
    return
  }

  submittingReview.value = true

  try {
    await createReview(route.params.id, {
      customerName: customerName.value.trim(),
      rating: Number(rating.value),
      comment: comment.value.trim(),
    })

    successMessage.value = 'Review submitted successfully!'

    customerName.value = ''
    rating.value = 5
    comment.value = ''

    await fetchReviews()
    await fetchRestaurant()
  } catch (err) {
    reviewError.value = err.message
  } finally {
    submittingReview.value = false
  }
}

// Load all data
const loadPage = async () => {
  loading.value = true
  error.value = ''

  await Promise.all([
    fetchRestaurant(),
    fetchMenuItems(),
    fetchReviews(),
  ])

  loading.value = false
}

onMounted(loadPage)
</script>

<template>
  <div class="space-y-8 pb-24">

    <!-- Loading -->
    <div v-if="loading" class="text-center py-10">
      Loading restaurant...
    </div>

    <!-- Error -->
    <div
      v-else-if="error"
      class="bg-red-100 text-red-700 p-4 rounded"
    >
      {{ error }}
    </div>

    <template v-else-if="restaurant">

      <!-- Restaurant Information -->
      <section class="border rounded-lg p-5 space-y-3">
        <h1 class="text-3xl font-bold">
          {{ restaurant.name }}
        </h1>

        <p class="text-gray-600">
          Category: {{ restaurant.category }}
        </p>

        <p class="text-gray-600">
          Address: {{ restaurant.address }}
        </p>

        <p class="text-gray-600">
          Phone: {{ restaurant.phone }}
        </p>

        <p>
          Rating: {{ restaurant.rating ?? 0 }}/5
        </p>

        <span
          :class="restaurant.isOpen
            ? 'text-green-600'
            : 'text-red-600'"
          class="font-semibold"
        >
          {{ restaurant.isOpen ? 'Open' : 'Closed' }}
        </span>
      </section>

      <!-- Menu Items -->
      <section class="space-y-4">
        <h2 class="text-2xl font-bold">
          Menu
        </h2>

        <div
          v-if="menuItems.length === 0"
          class="text-gray-500"
        >
          No menu items available.
        </div>

        <div
          v-for="item in menuItems"
          :key="item._id"
          class="border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div>
            <h3 class="font-semibold text-lg">
              {{ item.name }}
            </h3>

            <p class="text-gray-600 text-sm">
              {{ item.description }}
            </p>

            <p class="font-semibold mt-2">
              ${{ formatPrice(item.price) }}
            </p>

            <span
              :class="item.isAvailable
                ? 'text-green-600'
                : 'text-red-600'"
              class="text-sm"
            >
              {{ item.isAvailable ? 'Available' : 'Unavailable' }}
            </span>
          </div>

          <button
            @click="addToCart(item)"
            :disabled="!item.isAvailable || !restaurant.isOpen"
            class="bg-gray-800 text-white px-4 py-2 rounded disabled:opacity-40"
          >
            Add to Cart
          </button>
        </div>
      </section>

      <!-- Reviews -->
      <section class="space-y-4">
        <h2 class="text-2xl font-bold">
          Customer Reviews
        </h2>

        <div
          v-if="reviews.length === 0"
          class="text-gray-500"
        >
          No reviews yet.
        </div>

        <div
          v-for="review in reviews"
          :key="review._id"
          class="border rounded-lg p-4 space-y-2"
        >
          <div class="flex justify-between items-center gap-3">
            <h3 class="font-semibold">
              {{ review.customerName }}
            </h3>

            <span class="text-yellow-500">
              {{ '★'.repeat(Number(review.rating) || 0) }}
            </span>
          </div>

          <p class="text-gray-600">
            {{ review.comment || 'No comment' }}
          </p>

          <RouterLink
            :to="`/reviews/${review._id}/edit`"
            class="text-blue-600 underline text-sm"
          >
            Edit or delete review
          </RouterLink>
        </div>
      </section>

      <!-- Create Review -->
      <section class="border rounded-lg p-5 space-y-4">
        <h2 class="text-2xl font-bold">
          Write a Review
        </h2>

        <form @submit.prevent="submitReview" class="space-y-4">

          <div>
            <label class="block font-medium mb-1">
              Your name
            </label>

            <input
              v-model="customerName"
              type="text"
              placeholder="Enter your name"
              class="w-full border rounded p-2"
            />
          </div>

          <div>
            <label class="block font-medium mb-1">
              Rating
            </label>

            <select
              v-model.number="rating"
              class="border rounded p-2"
            >
              <option :value="5">5 Stars</option>
              <option :value="4">4 Stars</option>
              <option :value="3">3 Stars</option>
              <option :value="2">2 Stars</option>
              <option :value="1">1 Star</option>
            </select>
          </div>

          <div>
            <label class="block font-medium mb-1">
              Comment
            </label>

            <textarea
              v-model="comment"
              rows="4"
              placeholder="Write your review..."
              class="w-full border rounded p-2"
            ></textarea>
          </div>

          <p
            v-if="reviewError"
            class="text-red-600"
          >
            {{ reviewError }}
          </p>

          <button
            type="submit"
            :disabled="submittingReview"
            class="bg-gray-800 text-white px-5 py-2 rounded disabled:opacity-50"
          >
            {{ submittingReview ? 'Submitting...' : 'Submit Review' }}
          </button>

        </form>
      </section>

    </template>

    <!-- Success Message -->
    <div
      v-if="successMessage"
      class="bg-green-100 text-green-700 p-3 rounded"
    >
      {{ successMessage }}
    </div>

    <!-- Floating View Cart -->
    <RouterLink
      to="/cart"
      class="fixed bottom-6 right-6 z-50 bg-gray-900 hover:bg-gray-700 text-white px-6 py-4 rounded-full shadow-xl flex items-center gap-3 transition duration-200"
    >
      <span class="text-xl">🛒</span>

      <span class="font-semibold">
        View Cart ({{ cartStore.cartCount }})
      </span>

      <span class="bg-white text-gray-900 px-3 py-1 rounded-full font-bold text-sm">
        ${{ formatPrice(cartStore.cartTotal) }}
      </span>
    </RouterLink>

  </div>
</template>
