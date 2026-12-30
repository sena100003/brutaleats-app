<!-- TODO: build this screen. Use the Options API or the Composition API. -->

<script setup>
import { ref, onMounted, nextTick } from 'vue'

import {
  getRestaurants,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant
} from '../services/restaurantService'

// ==============================
// 1. DATA AND STATE
// ==============================

const restaurants = ref([])

const loading = ref(false)
const error = ref('')
const success = ref('')

// Search
const search = ref('')

// Pagination
const page = ref(1)

const pagination = ref({
  total: 0,
  page: 1,
  totalPages: 1
})

// Form
const showForm = ref(false)
const editingId = ref(null)
const formSection = ref(null)

const form = ref({
  name: '',
  category: 'khmer',
  address: '',
  phone: '',
  isOpen: true
})

// ==============================
// 2. RESET FORM
// ==============================

const resetForm = () => {
  form.value = {
    name: '',
    category: 'khmer',
    address: '',
    phone: '',
    isOpen: true
  }

  editingId.value = null
  showForm.value = false
}

// ==============================
// 3. FETCH RESTAURANTS
// ==============================

const fetchRestaurants = async () => {
  loading.value = true
  error.value = ''

  try {
    const result = await getRestaurants({
      page: page.value,
      limit: 5,
      search: search.value.trim()
    })

    restaurants.value = result.data || []

    pagination.value = result.pagination || {
      total: restaurants.value.length,
      page: page.value,
      totalPages: 1
    }

  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// ==============================
// 4. SEARCH RESTAURANTS
// ==============================

const handleSearch = () => {
  page.value = 1
  fetchRestaurants()
}

// ==============================
// 5. OPEN CREATE FORM
// ==============================

const openCreateForm = async () => {
  resetForm()

  error.value = ''
  success.value = ''

  showForm.value = true

  await nextTick()

  formSection.value?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  })
}

// ==============================
// 6. EDIT RESTAURANT
// ==============================

const editRestaurant = async (restaurant) => {
  editingId.value = restaurant._id

  form.value = {
    name: restaurant.name,
    category: restaurant.category,
    address: restaurant.address,
    phone: restaurant.phone,
    isOpen: restaurant.isOpen
  }

  error.value = ''
  success.value = ''

  showForm.value = true

  await nextTick()

  formSection.value?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  })
}

// ==============================
// 7. CREATE OR UPDATE
// ==============================

const saveRestaurant = async () => {
  error.value = ''
  success.value = ''

  // Check whether this is Create or Update
  const isCreating = !editingId.value

  try {
    if (isCreating) {
      await createRestaurant(form.value)

      success.value = 'Restaurant created successfully!'
    } else {
      await updateRestaurant(
        editingId.value,
        form.value
      )

      success.value = 'Restaurant updated successfully!'
    }

    // Reset form after successful save
    resetForm()

    // Return to page 1 only after creating
    if (isCreating) {
      page.value = 1
    }

    await fetchRestaurants()

  } catch (err) {
    error.value = err.message
  }
}

// ==============================
// 8. DELETE RESTAURANT
// ==============================

const removeRestaurant = async (id) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this restaurant?'
  )

  if (!confirmed) return

  error.value = ''
  success.value = ''

  try {
    await deleteRestaurant(id)

    success.value = 'Restaurant deleted successfully!'

    if (
      restaurants.value.length === 1 &&
      page.value > 1
    ) {
      page.value--
    }

    await fetchRestaurants()

  } catch (err) {
    error.value = err.message
  }
}

// ==============================
// 9. PAGINATION
// ==============================

const previousPage = () => {
  if (page.value > 1 && !loading.value) {
    page.value--
    fetchRestaurants()
  }
}

const nextPage = () => {
  if (
    page.value < pagination.value.totalPages &&
    !loading.value
  ) {
    page.value++
    fetchRestaurants()
  }
}

// ==============================
// 10. LOAD DATA
// ==============================

onMounted(() => {
  fetchRestaurants()
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 p-6">

    <div class="mx-auto max-w-6xl">

      <!-- HEADER -->
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 class="text-3xl font-bold text-slate-800">
            Manage Restaurants
          </h1>

          <p class="mt-1 text-slate-500">
            Manage your restaurant information
          </p>
        </div>

        <button
          @click="openCreateForm"
          class="rounded-lg bg-slate-800 px-5 py-3 font-semibold text-white transition hover:bg-slate-700"
        >
          + New Restaurant
        </button>

      </div>

      <!-- SUCCESS MESSAGE -->
      <div
        v-if="success"
        class="mb-4 rounded-lg bg-green-100 p-3 text-green-700"
      >
        {{ success }}
      </div>

      <!-- ERROR MESSAGE -->
      <div
        v-if="error"
        class="mb-4 rounded-lg bg-red-100 p-3 text-red-700"
      >
        {{ error }}
      </div>

      <!-- CREATE / EDIT FORM -->
      <div
        v-if="showForm"
        ref="formSection"
        class="mb-6 scroll-mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >

        <h2 class="mb-5 text-xl font-bold text-slate-800">
          {{ editingId ? 'Edit Restaurant' : 'New Restaurant' }}
        </h2>

        <form @submit.prevent="saveRestaurant">

          <!-- NAME AND CATEGORY -->
          <div class="grid gap-4 md:grid-cols-2">

            <input
              v-model.trim="form.name"
              type="text"
              placeholder="Restaurant name"
              required
              class="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
            />

            <select
              v-model="form.category"
              required
              class="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
            >
              <option value="khmer">Khmer</option>
              <option value="chinese">Chinese</option>
              <option value="fast-food">Fast Food</option>
              <option value="drinks">Drinks</option>
              <option value="other">Other</option>
            </select>

            <!-- ADDRESS -->
            <input
              v-model.trim="form.address"
              type="text"
              placeholder="Address"
              required
              class="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
            />

            <!-- PHONE -->
            <input
              v-model.trim="form.phone"
              type="text"
              placeholder="Phone"
              required
              class="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
            />

          </div>

          <!-- OPEN STATUS -->
          <label class="mt-4 flex items-center gap-2 text-slate-700">

            <input
              v-model="form.isOpen"
              type="checkbox"
              class="h-4 w-4"
            />

            Open

          </label>

          <!-- BUTTONS -->
          <div class="mt-5 flex gap-3">

            <button
              type="submit"
              :disabled="loading"
              class="rounded-lg bg-slate-800 px-6 py-2 font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
            >
              {{ editingId ? 'Update' : 'Save' }}
            </button>

            <button
              type="button"
              @click="resetForm"
              class="rounded-lg border border-slate-300 px-6 py-2 transition hover:bg-slate-100"
            >
              Cancel
            </button>

          </div>

        </form>

      </div>

      <!-- SEARCH -->
      <div class="mb-5 rounded-xl bg-white p-4 shadow-sm">

        <div class="flex flex-wrap gap-3">

          <input
            v-model="search"
            @keyup.enter="handleSearch"
            type="text"
            placeholder="Search restaurants..."
            class="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />

          <button
            @click="handleSearch"
            class="rounded-lg bg-slate-800 px-6 py-3 text-white transition hover:bg-slate-700"
          >
            Search
          </button>

        </div>

      </div>

      <!-- RESTAURANT LIST -->
      <div class="rounded-xl bg-white p-5 shadow-sm">

        <!-- LIST HEADER -->
        <div class="mb-4 flex items-center justify-between">

          <h2 class="text-xl font-bold text-slate-800">
            Restaurant List
          </h2>

          <span class="text-slate-500">
            Total: {{ pagination.total }}
          </span>

        </div>

        <!-- LOADING -->
        <p
          v-if="loading"
          class="py-6 text-center text-slate-500"
        >
          Loading restaurants...
        </p>

        <!-- EMPTY -->
        <p
          v-else-if="restaurants.length === 0"
          class="py-6 text-center text-slate-500"
        >
          No restaurants found.
        </p>

        <!-- RESTAURANTS -->
        <div v-else>

          <div
            v-for="restaurant in restaurants"
            :key="restaurant._id"
            class="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 py-4"
          >

            <!-- RESTAURANT INFORMATION -->
            <div>

              <h3 class="font-semibold text-slate-800">
                {{ restaurant.name }}
              </h3>

              <p class="mt-1 text-sm text-slate-500">
                {{ restaurant.category }}
                ·
                {{ restaurant.address }}
                ·
                {{ restaurant.phone }}
              </p>

              <span
                :class="restaurant.isOpen
                  ? 'text-green-600'
                  : 'text-red-500'"
                class="mt-1 inline-block text-sm font-medium"
              >
                {{ restaurant.isOpen ? 'Open' : 'Closed' }}
              </span>

            </div>
            
            <!-- ACTION BUTTONS -->
            <div class="flex flex-wrap gap-2">

              <!-- Menu Button -->
              <RouterLink
                :to="{
                  name: 'manage-menu',
                  params: { id: restaurant._id }
                }"
                class="rounded-lg bg-slate-800 px-4 py-2 text-white transition hover:bg-slate-700"
              >
                Menu
              </RouterLink>

              <!-- Edit Button -->
              <button
                @click="editRestaurant(restaurant)"
                class="rounded-lg border border-slate-300 px-4 py-2 transition hover:bg-slate-100"
              >
                Edit
              </button>

              <!-- Delete Button -->
              <button
                @click="removeRestaurant(restaurant._id)"
                class="rounded-lg border border-red-300 px-4 py-2 text-red-600 transition hover:bg-red-50"
              >
                Delete
              </button>

            </div>

          </div>

        </div>

        <!-- PAGINATION -->
        <div class="mt-6 flex flex-wrap items-center justify-center gap-5">

          <button
            @click="previousPage"
            :disabled="page <= 1 || loading"
            class="rounded-lg border border-slate-300 px-4 py-2 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Previous
          </button>

          <span class="text-sm text-slate-600">
            Page {{ page }} of {{ pagination.totalPages }}
          </span>

          <button
            @click="nextPage"
            :disabled="page >= pagination.totalPages || loading"
            class="rounded-lg border border-slate-300 px-4 py-2 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next →
          </button>

        </div>

      </div>

    </div>

  </div>
</template>
