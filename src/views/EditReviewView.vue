<!-- TODO: build this screen. Use the Options API or the Composition API. -->

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { getReviewById, updateReview, deleteReview } from '../services/reviewService'
import { getRestaurantById } from '../services/restaurantService'

// Router
const route = useRoute()
const router = useRouter()

// Reactive variables
const review = ref(null)
const restaurantName = ref('')
const restaurantId = ref('')

const rating = ref(5)
const comment = ref('')

const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const error = ref('')
const success = ref('')

// Step 1: Get review information
const fetchReview = async () => {
  loading.value = true
  error.value = ''

  try {
    // Get review ID from URL
    const id = route.params.id

    // Call Endpoint 18
    const response = await getReviewById(id)

    review.value = response.data

    // Get restaurant ID from review
    const restaurant = review.value.restaurant

    restaurantId.value =
      typeof restaurant === 'object' ? restaurant._id : restaurant

    // Get existing review information
    rating.value = review.value.rating
    comment.value = review.value.comment || ''

    // Get restaurant name
    const restaurantResponse = await getRestaurantById(
      restaurantId.value
    )

    restaurantName.value = restaurantResponse.data.name

  } catch (err) {
    error.value = err.message || 'Failed to load review'
  } finally {
    loading.value = false
  }
}

// Step 2: Update review
const saveReview = async () => {
  error.value = ''
  success.value = ''

  if (!rating.value || rating.value < 1 || rating.value > 5) {
    error.value = 'Please select a rating from 1 to 5'
    return
  }

  saving.value = true

  try {
    // Call Endpoint 19
    await updateReview(route.params.id, {
      rating: Number(rating.value),
      comment: comment.value.trim(),
    })

    success.value = 'Review updated successfully!'

    // Return to restaurant page
    setTimeout(() => {
      router.push(`/restaurants/${restaurantId.value}`)
    }, 800)

  } catch (err) {
    error.value = err.message || 'Failed to update review'
  } finally {
    saving.value = false
  }
}

// Step 3: Delete review
const removeReview = async () => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this review?'
  )

  if (!confirmed) return

  error.value = ''
  deleting.value = true

  try {
    // Call Endpoint 20
    await deleteReview(route.params.id)

    // Return to restaurant page
    router.push(`/restaurants/${restaurantId.value}`)

  } catch (err) {
    error.value = err.message || 'Failed to delete review'
  } finally {
    deleting.value = false
  }
}

// Step 4: Load review when page opens
onMounted(() => {
  fetchReview()
})
</script>

<template>
  <div class="max-w-3xl mx-auto p-6">

    <!-- Page title -->
    <h1 class="text-2xl font-bold mb-6">
      Edit Review
    </h1>

    <!-- Loading -->
    <div v-if="loading" class="text-gray-500">
      Loading review...
    </div>

    <!-- Error -->
    <div
      v-else-if="error && !review"
      class="bg-red-100 text-red-700 p-3 rounded"
    >
      {{ error }}
    </div>

    <!-- Review form -->
    <div v-else-if="review" class="space-y-5">

      <!-- Restaurant name -->
      <h2 class="text-xl font-semibold">
        Review for {{ restaurantName || 'Restaurant' }}
      </h2>

      <!-- Rating -->
      <div>
        <label class="block font-medium mb-2">
          Rating
        </label>

        <select
          v-model.number="rating"
          class="border rounded-lg px-3 py-2 w-24"
        >
          <option v-for="star in 5" :key="star" :value="star">
            ★ {{ star }}
          </option>
        </select>
      </div>

      <!-- Comment -->
      <div>
        <label class="block font-medium mb-2">
          Comment
        </label>

        <textarea
          v-model="comment"
          rows="4"
          placeholder="Write your comment..."
          class="border rounded-lg p-3 w-full resize-y"
        ></textarea>
      </div>

      <!-- Error message -->
      <div
        v-if="error"
        class="bg-red-100 text-red-700 p-3 rounded"
      >
        {{ error }}
      </div>

      <!-- Success message -->
      <div
        v-if="success"
        class="bg-green-100 text-green-700 p-3 rounded"
      >
        {{ success }}
      </div>

      <!-- Buttons -->
      <div class="flex gap-3">

        <button
          @click="saveReview"
          :disabled="saving || deleting"
          class="bg-slate-700 text-white px-5 py-2 rounded-lg hover:bg-slate-800 disabled:opacity-50"
        >
          {{ saving ? 'Saving...' : 'Save' }}
        </button>

        <button
          @click="removeReview"
          :disabled="saving || deleting"
          class="border border-gray-400 px-5 py-2 rounded-lg hover:bg-gray-100 disabled:opacity-50"
        >
          {{ deleting ? 'Deleting...' : 'Delete review' }}
        </button>

      </div>

    </div>
  </div>
</template>
