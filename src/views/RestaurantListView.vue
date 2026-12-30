<!-- TODO: build this screen. Use the Options API or the Composition API. -->


<script setup>
import { ref, onMounted } from 'vue'
import { getRestaurants } from '../services/restaurantService'

// Restaurants data
const restaurants = ref([])
const loading = ref(false)
const error = ref('')

// Pagination
const currentPage = ref(1)
const totalPages = ref(1)
const limit = 9

// Fetch restaurants from API
const fetchRestaurants = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await getRestaurants({
      page: currentPage.value,
      limit: limit,
    })

    restaurants.value = response.data
    totalPages.value = response.pagination.totalPages

  } catch (err) {
    error.value = err.message || 'Failed to load restaurants'
  } finally {
    loading.value = false
  }
}

// Previous page
const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    fetchRestaurants()
  }
}

// Next page
const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
    fetchRestaurants()
  }
}

// Load data
onMounted(() => {
  fetchRestaurants()
})
</script>

<template>
  <div class="max-w-6xl mx-auto px-6 py-8">

    <!-- Page title -->
    <h1 class="text-3xl font-bold mb-6">
      Restaurant List
    </h1>

    <!-- Loading -->
    <div v-if="loading" class="text-gray-500 text-center py-8">
      Loading restaurants...
    </div>

    <!-- Error -->
    <div
      v-else-if="error"
      class="bg-red-100 text-red-700 p-4 rounded-lg"
    >
      {{ error }}

      <button @click="fetchRestaurants" class="underline ml-2">
        Try again
      </button>
    </div>

    <!-- Empty data -->
    <div
      v-else-if="restaurants.length === 0"
      class="text-gray-500 text-center py-8"
    >
      No restaurants found.
    </div>

    <!-- Restaurant Grid -->
    <div
      v-else
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch"
    >

      <!-- Restaurant Card -->
      <div
        v-for="restaurant in restaurants"
        :key="restaurant._id"
        class="border border-gray-300 rounded-xl p-5 shadow-sm hover:shadow-md transition flex flex-col min-h-[350px] h-full"
      >

        <!-- Restaurant Information -->
        <div>

          <!-- Name -->
          <h2 class="text-xl font-bold mb-3">
            {{ restaurant.name }}
          </h2>

          <!-- Category -->
          <p class="text-gray-600 mb-2 capitalize">
            Category: {{ restaurant.category }}
          </p>

          <!-- Address -->
          <p class="text-gray-600 mb-2">
            Address: {{ restaurant.address }}
          </p>

          <!-- Phone -->
          <p class="text-gray-600 mb-3">
            Phone: {{ restaurant.phone }}
          </p>

          <!-- Rating -->
          <p class="mb-3">
            <span class="text-yellow-400">⭐</span>
            Rating: {{ restaurant.rating }}/5
          </p>

        </div>

        <!-- Card Footer -->
        <div class="mt-auto pt-3">

          <!-- Open / Closed -->
          <div class="mb-4">
            <span
              v-if="restaurant.isOpen"
              class="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium"
            >
              Open
            </span>

            <span
              v-else
              class="inline-block bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-medium"
            >
              Closed
            </span>
          </div>

          <!-- View Menu & Reviews -->
          <RouterLink
            :to="`/restaurants/${restaurant._id}`"
            class="flex items-center justify-center w-full min-h-[52px] px-4 py-3 bg-slate-700 hover:bg-slate-800 text-white rounded-lg text-center transition"
          >
            View Menu & Reviews
          </RouterLink>

        </div>

      </div>

    </div>

    <!-- Pagination -->
    <div
      v-if="!loading && !error && restaurants.length > 0"
      class="flex justify-center items-center gap-5 mt-9"
    >

      <button
        @click="previousPage"
        :disabled="currentPage === 1"
        class="px-5 py-3 border rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        ← Previous
      </button>

      <span class="text-gray-600">
        Page {{ currentPage }} of {{ totalPages }}
      </span>

      <button
        @click="nextPage"
        :disabled="currentPage === totalPages"
        class="px-5 py-3 border rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Next →
      </button>

    </div>

  </div>
</template>
