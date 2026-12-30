<!-- TODO: build this screen. Use the Options API or the Composition API. -->

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'

import {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem
} from '../services/menuItemService'

import { getRestaurants } from '../services/restaurantService'

// ========================================
// 1. ROUTE AND DATA
// ========================================

const route = useRoute()

const restaurantId = route.params.id

const restaurant = ref(null)
const restaurants = ref([])
const menuItems = ref([])

const loading = ref(false)
const error = ref('')
const success = ref('')

// ========================================
// 2. SEARCH AND FILTER
// ========================================

const search = ref('')
const minPrice = ref('')
const maxPrice = ref('')
const availability = ref('')
const sort = ref('')

// ========================================
// 3. PAGINATION
// ========================================

const page = ref(1)

const pagination = ref({
  total: 0,
  totalPages: 1
})

// ========================================
// 4. FORM
// ========================================

const showForm = ref(false)
const editingId = ref(null)
const formSection = ref(null)

const form = ref({
  name: '',
  description: '',
  price: '',
  isAvailable: true
})

// ========================================
// 5. RESET FORM
// ========================================

const resetForm = () => {
  form.value = {
    name: '',
    description: '',
    price: '',
    isAvailable: true
  }

  editingId.value = null
  showForm.value = false
}

// ========================================
// 6. FETCH RESTAURANT INFORMATION
// ========================================

const fetchRestaurant = async () => {
  try {
    const result = await getRestaurants({
      limit: 100
    })

    restaurants.value = result.data || []

    restaurant.value = restaurants.value.find(
      item => item._id === restaurantId
    ) || null

  } catch (err) {
    error.value = err.message
  }
}

// ========================================
// 7. FETCH MENU ITEMS
// ========================================

const fetchMenuItems = async () => {
  loading.value = true
  error.value = ''

  try {
    const params = {
      page: page.value,
      limit: 5,
      restaurant: restaurantId,
      search: search.value.trim()
    }

    if (minPrice.value !== '') {
      params.minPrice = minPrice.value
    }

    if (maxPrice.value !== '') {
      params.maxPrice = maxPrice.value
    }

    if (availability.value !== '') {
      params.isAvailable = availability.value
    }

    if (sort.value !== '') {
      params.sort = sort.value
    }

    const result = await getMenuItems(params)

    menuItems.value = result.data || []

    pagination.value = result.pagination || {
      total: menuItems.value.length,
      totalPages: 1
    }

  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// ========================================
// 8. APPLY FILTERS
// ========================================

const applyFilters = () => {
  page.value = 1
  fetchMenuItems()
}

const clearFilters = () => {
  search.value = ''
  minPrice.value = ''
  maxPrice.value = ''
  availability.value = ''
  sort.value = ''
  page.value = 1

  fetchMenuItems()
}

// ========================================
// 9. OPEN CREATE FORM
// ========================================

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

// ========================================
// 10. EDIT MENU ITEM
// ========================================

const editMenuItem = async (item) => {
  editingId.value = item._id

  form.value = {
    name: item.name,
    description: item.description || '',
    price: item.price,
    isAvailable: item.isAvailable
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

// ========================================
// 11. CREATE OR UPDATE MENU ITEM
// ========================================

const saveMenuItem = async () => {
  error.value = ''
  success.value = ''

  const menuItemData = {
    name: form.value.name.trim(),
    description: form.value.description.trim(),
    price: Number(form.value.price),
    restaurant: restaurantId,
    isAvailable: form.value.isAvailable
  }

  try {
    if (editingId.value) {
      const id = editingId.value

      await updateMenuItem(id, {
        name: menuItemData.name,
        description: menuItemData.description,
        price: menuItemData.price,
        isAvailable: menuItemData.isAvailable
      })

      success.value = 'Menu item updated successfully!'

    } else {
      await createMenuItem(menuItemData)

      success.value = 'Menu item created successfully!'
      page.value = 1
    }

    resetForm()

    await fetchMenuItems()

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })

  } catch (err) {
    error.value = err.message
  }
}

// ========================================
// 12. DELETE MENU ITEM
// ========================================

const removeMenuItem = async (id) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this menu item?'
  )

  if (!confirmed) return

  error.value = ''
  success.value = ''

  try {
    await deleteMenuItem(id)

    success.value = 'Menu item deleted successfully!'

    if (menuItems.value.length === 1 && page.value > 1) {
      page.value--
    }

    await fetchMenuItems()

  } catch (err) {
    error.value = err.message
  }
}

// ========================================
// 13. PAGINATION
// ========================================

const previousPage = () => {
  if (page.value > 1 && !loading.value) {
    page.value--
    fetchMenuItems()
  }
}

const nextPage = () => {
  if (
    page.value < pagination.value.totalPages &&
    !loading.value
  ) {
    page.value++
    fetchMenuItems()
  }
}

// ========================================
// 14. FORMAT PRICE
// ========================================

const formatPrice = (price) => {
  return `$${Number(price || 0).toFixed(2)}`
}

// ========================================
// 15. LOAD DATA
// ========================================

onMounted(async () => {
  await fetchRestaurant()

  if (restaurant.value) {
    await fetchMenuItems()
  } else {
    error.value = 'Restaurant not found.'
  }
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 p-6">

    <div class="mx-auto max-w-6xl">

      <!-- HEADER -->
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 class="text-3xl font-bold text-slate-800">
            Manage Menu
          </h1>

          <p class="mt-1 text-slate-500">
            {{ restaurant?.name || 'Loading restaurant...' }}
          </p>
        </div>

        <button
          @click="openCreateForm"
          :disabled="!restaurant"
          class="rounded-lg bg-slate-800 px-5 py-3 font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
        >
          + New Menu Item
        </button>

      </div>

      <!-- SUCCESS -->
      <div
        v-if="success"
        class="mb-4 rounded-lg bg-green-100 p-3 text-green-700"
      >
        {{ success }}
      </div>

      <!-- ERROR -->
      <div
        v-if="error"
        class="mb-4 rounded-lg bg-red-100 p-3 text-red-700"
      >
        {{ error }}
      </div>

      <!-- FORM -->
      <div
        v-if="showForm"
        ref="formSection"
        class="mb-6 scroll-mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >

        <h2 class="mb-5 text-xl font-bold text-slate-800">
          {{ editingId ? 'Edit Menu Item' : 'New Menu Item' }}
        </h2>

        <form @submit.prevent="saveMenuItem">

          <div class="grid gap-4 md:grid-cols-2">

            <input
              v-model.trim="form.name"
              type="text"
              placeholder="Menu item name"
              required
              class="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
            />

            <input
              v-model="form.price"
              type="number"
              min="0"
              step="0.01"
              placeholder="Price"
              required
              class="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
            />

            <textarea
              v-model.trim="form.description"
              placeholder="Description"
              rows="3"
              class="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 md:col-span-2"
            ></textarea>

          </div>

          <label class="mt-4 flex items-center gap-2 text-slate-700">

            <input
              v-model="form.isAvailable"
              type="checkbox"
              class="h-4 w-4"
            />

            Available

          </label>

          <div class="mt-5 flex gap-3">

            <button
              type="submit"
              :disabled="loading"
              class="rounded-lg bg-slate-800 px-6 py-2 font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
            >
              {{ editingId ? 'Update' : 'Save' }}
            </button>

            <button
              type="button"
              @click="resetForm"
              class="rounded-lg border border-slate-300 px-6 py-2 hover:bg-slate-100"
            >
              Cancel
            </button>

          </div>

        </form>

      </div>

      <!-- FILTERS -->
      <div class="mb-5 rounded-xl bg-white p-5 shadow-sm">

        <h2 class="mb-4 font-bold text-slate-800">
          Search and Filter
        </h2>

        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

          <input
            v-model="search"
            @keyup.enter="applyFilters"
            type="text"
            placeholder="Search menu items..."
            class="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />

          <input
            v-model="minPrice"
            type="number"
            min="0"
            step="0.01"
            placeholder="Minimum price"
            class="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />

          <input
            v-model="maxPrice"
            type="number"
            min="0"
            step="0.01"
            placeholder="Maximum price"
            class="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />

          <select
            v-model="availability"
            class="rounded-lg border border-slate-300 px-4 py-3"
          >
            <option value="">All Availability</option>
            <option value="true">Available</option>
            <option value="false">Unavailable</option>
          </select>

          <select
            v-model="sort"
            class="rounded-lg border border-slate-300 px-4 py-3"
          >
            <option value="">Newest First</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
          </select>

          <div class="flex gap-2">

            <button
              @click="applyFilters"
              class="flex-1 rounded-lg bg-slate-800 px-4 py-3 text-white hover:bg-slate-700"
            >
              Search
            </button>

            <button
              @click="clearFilters"
              class="rounded-lg border border-slate-300 px-4 py-3 hover:bg-slate-100"
            >
              Clear
            </button>

          </div>

        </div>

      </div>

      <!-- MENU LIST -->
      <div class="rounded-xl bg-white p-5 shadow-sm">

        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">

          <h2 class="text-xl font-bold text-slate-800">
            Menu Items
          </h2>

          <span class="text-slate-500">
            Total: {{ pagination.total || 0 }}
          </span>

        </div>

        <!-- LOADING -->
        <p
          v-if="loading"
          class="py-8 text-center text-slate-500"
        >
          Loading menu items...
        </p>

        <!-- EMPTY -->
        <div
          v-else-if="menuItems.length === 0"
          class="py-8 text-center text-slate-500"
        >
          No menu items found.
        </div>

        <!-- ITEMS -->
        <div v-else>

          <div
            v-for="item in menuItems"
            :key="item._id"
            class="mb-3 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 py-4"
          >

            <div class="min-w-0 flex-1">

              <h3 class="font-semibold text-slate-800">
                {{ item.name }}
              </h3>

              <p class="mt-1 text-sm text-slate-500">
                {{ item.description || 'No description' }}
              </p>

              <p class="mt-2 font-bold text-slate-800">
                {{ formatPrice(item.price) }}
              </p>

              <span
                :class="item.isAvailable
                  ? 'text-green-600'
                  : 'text-red-500'"
                class="mt-1 inline-block text-sm font-medium"
              >
                {{ item.isAvailable ? 'Available' : 'Unavailable' }}
              </span>

            </div>

            <div class="flex gap-2">

              <button
                @click="editMenuItem(item)"
                class="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-100"
              >
                Edit
              </button>

              <button
                @click="removeMenuItem(item._id)"
                class="rounded-lg border border-red-300 px-4 py-2 text-red-600 hover:bg-red-50"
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
            class="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-100 disabled:opacity-40"
          >
            ← Previous
          </button>

          <span class="text-sm text-slate-600">
            Page {{ page }} of {{ pagination.totalPages || 1 }}
          </span>

          <button
            @click="nextPage"
            :disabled="page >= pagination.totalPages || loading"
            class="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-100 disabled:opacity-40"
          >
            Next →
          </button>

        </div>

      </div>

    </div>

  </div>
</template>
