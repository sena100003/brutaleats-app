<!-- TODO: build this screen. Use the Options API or the Composition API. -->

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'

import {
  getDrivers,
  createDriver,
  updateDriver,
  deleteDriver
} from '../services/driverService'

// ===============================
// 1. STATE
// ===============================

const drivers = ref([])
const loading = ref(false)
const error = ref('')
const success = ref('')

// Form
const showForm = ref(false)
const editingId = ref(null)
const formSection = ref(null)

// Filters
const vehicleFilter = ref('')
const availabilityFilter = ref('')

// Pagination
const currentPage = ref(1)
const limit = 5

// Form data
const form = ref({
  name: '',
  phone: '',
  vehicle: 'motorbike',
  isAvailable: true
})

// ===============================
// 2. GET ALL DRIVERS
// ===============================

const fetchDrivers = async () => {
  loading.value = true
  error.value = ''

  try {
    const result = await getDrivers()

    drivers.value = result.data || []

  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// ===============================
// 3. FILTER DRIVERS
// ===============================

const filteredDrivers = computed(() => {
  return drivers.value.filter(driver => {

    const matchVehicle =
      !vehicleFilter.value ||
      driver.vehicle === vehicleFilter.value

    const matchAvailability =
      availabilityFilter.value === '' ||
      String(driver.isAvailable) === availabilityFilter.value

    return matchVehicle && matchAvailability
  })
})

// ===============================
// 4. PAGINATION
// ===============================

const totalPages = computed(() => {
  return Math.max(
    1,
    Math.ceil(filteredDrivers.value.length / limit)
  )
})

const paginatedDrivers = computed(() => {
  const start = (currentPage.value - 1) * limit

  return filteredDrivers.value.slice(
    start,
    start + limit
  )
})

const changePage = (page) => {
  if (
    page >= 1 &&
    page <= totalPages.value &&
    !loading.value
  ) {
    currentPage.value = page
  }
}

// Reset page when filters change
const resetPage = () => {
  currentPage.value = 1
}

// ===============================
// 5. RESET FORM
// ===============================

const resetForm = () => {
  form.value = {
    name: '',
    phone: '',
    vehicle: 'motorbike',
    isAvailable: true
  }

  editingId.value = null
  showForm.value = false
}

// ===============================
// 6. OPEN NEW DRIVER FORM
// ===============================

const openNewForm = async () => {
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

// ===============================
// 7. EDIT DRIVER
// ===============================

const editDriver = async (driver) => {
  editingId.value = driver._id

  form.value = {
    name: driver.name,
    phone: driver.phone,
    vehicle: driver.vehicle,
    isAvailable: driver.isAvailable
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

// ===============================
// 8. CREATE OR UPDATE DRIVER
// ===============================

const saveDriver = async () => {
  error.value = ''
  success.value = ''

  if (
    !form.value.name.trim() ||
    !form.value.phone.trim()
  ) {
    error.value = 'Please enter driver name and phone.'
    return
  }

  try {
    const driverData = {
      name: form.value.name.trim(),
      phone: form.value.phone.trim(),
      vehicle: form.value.vehicle,
      isAvailable: form.value.isAvailable
    }

    if (editingId.value) {

      await updateDriver(
        editingId.value,
        driverData
      )

      success.value = 'Driver updated successfully!'

    } else {

      await createDriver(driverData)

      success.value = 'Driver created successfully!'
    }

    resetForm()

    await fetchDrivers()

    currentPage.value = 1

  } catch (err) {
    error.value = err.message
  }
}

// ===============================
// 9. DELETE DRIVER
// ===============================

const removeDriver = async (driver) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${driver.name}?`
  )

  if (!confirmed) return

  error.value = ''
  success.value = ''

  try {
    await deleteDriver(driver._id)

    success.value = 'Driver deleted successfully!'

    if (editingId.value === driver._id) {
      resetForm()
    }

    await fetchDrivers()

    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value
    }

  } catch (err) {
    error.value = err.message
  }
}

// ===============================
// 10. UPDATE AVAILABILITY
// ===============================

const toggleAvailability = async (driver) => {
  error.value = ''
  success.value = ''

  try {
    await updateDriver(driver._id, {
      isAvailable: !driver.isAvailable
    })

    success.value = 'Driver availability updated!'

    await fetchDrivers()

  } catch (err) {
    error.value = err.message
  }
}

// ===============================
// 11. LOAD DATA
// ===============================

onMounted(() => {
  fetchDrivers()
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 p-6">

    <div class="mx-auto max-w-6xl">

      <!-- PAGE HEADER -->
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 class="text-3xl font-bold text-slate-800">
            Manage Drivers
          </h1>

          <p class="mt-1 text-slate-500">
            Manage your delivery drivers
          </p>
        </div>

        <button
          @click="openNewForm"
          class="rounded-lg bg-slate-800 px-5 py-3 font-semibold text-white transition hover:bg-slate-700"
        >
          + New Driver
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

      <!-- NEW / EDIT DRIVER FORM -->
      <div
        v-if="showForm"
        ref="formSection"
        class="mb-6 scroll-mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >

        <h2 class="mb-5 text-xl font-bold text-slate-800">
          {{ editingId ? 'Edit Driver' : 'New Driver' }}
        </h2>

        <form @submit.prevent="saveDriver">

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">

            <!-- DRIVER NAME -->
            <div>
              <label class="mb-2 block font-medium text-slate-700">
                Driver Name
              </label>

              <input
                v-model.trim="form.name"
                type="text"
                placeholder="Enter driver name"
                required
                class="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <!-- PHONE -->
            <div>
              <label class="mb-2 block font-medium text-slate-700">
                Phone
              </label>

              <input
                v-model.trim="form.phone"
                type="tel"
                placeholder="Enter phone number"
                required
                class="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <!-- VEHICLE -->
            <div>
              <label class="mb-2 block font-medium text-slate-700">
                Vehicle
              </label>

              <select
                v-model="form.vehicle"
                required
                class="w-full rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-blue-500"
              >
                <option value="motorbike">Motorbike</option>
                <option value="tuktuk">Tuk Tuk</option>
                <option value="car">Car</option>
              </select>
            </div>

            <!-- AVAILABILITY -->
            <div class="flex items-center gap-3 pt-8">

              <input
                v-model="form.isAvailable"
                type="checkbox"
                id="driverAvailable"
                class="h-5 w-5 accent-slate-800"
              />

              <label
                for="driverAvailable"
                class="text-slate-700"
              >
                Available
              </label>

            </div>

          </div>

          <!-- FORM BUTTONS -->
          <div class="mt-6 flex gap-3">

            <button
              type="submit"
              :disabled="loading"
              class="rounded-lg bg-slate-800 px-6 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
            >
              {{ editingId ? 'Update' : 'Save' }}
            </button>

            <button
              type="button"
              @click="resetForm"
              class="rounded-lg border border-slate-300 px-6 py-3 transition hover:bg-slate-100"
            >
              Cancel
            </button>

          </div>

        </form>

      </div>

      <!-- FILTER SECTION -->
      <div class="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

        <h2 class="mb-4 text-lg font-bold text-slate-800">
          Filter Drivers
        </h2>

        <div class="flex flex-wrap gap-4">

          <!-- VEHICLE FILTER -->
          <select
            v-model="vehicleFilter"
            @change="resetPage"
            class="rounded-lg border border-slate-300 bg-white px-4 py-3"
          >
            <option value="">All Vehicles</option>
            <option value="motorbike">Motorbike</option>
            <option value="tuktuk">Tuk Tuk</option>
            <option value="car">Car</option>
          </select>

          <!-- AVAILABILITY FILTER -->
          <select
            v-model="availabilityFilter"
            @change="resetPage"
            class="rounded-lg border border-slate-300 bg-white px-4 py-3"
          >
            <option value="">All Status</option>
            <option value="true">Available</option>
            <option value="false">Unavailable</option>
          </select>

        </div>

      </div>

      <!-- DRIVER LIST -->
      <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        <!-- LIST HEADER -->
        <div class="mb-5 flex items-center justify-between">

          <h2 class="text-xl font-bold text-slate-800">
            Driver List
          </h2>

          <span class="text-slate-500">
            Total: {{ filteredDrivers.length }}
          </span>

        </div>

        <!-- LOADING -->
        <div
          v-if="loading"
          class="py-8 text-center text-slate-500"
        >
          Loading drivers...
        </div>

        <!-- EMPTY -->
        <div
          v-else-if="filteredDrivers.length === 0"
          class="py-8 text-center text-slate-500"
        >
          No drivers found.
        </div>

        <!-- DRIVER ITEMS -->
        <div v-else>

          <div
            v-for="driver in paginatedDrivers"
            :key="driver._id"
            class="flex flex-col justify-between gap-4 border-b border-slate-200 py-5 sm:flex-row sm:items-center"
          >

            <!-- DRIVER INFORMATION -->
            <div class="flex-1">

              <h3 class="font-semibold text-slate-800">
                {{ driver.name }}
              </h3>

              <p class="mt-1 text-sm text-slate-500">
                {{ driver.vehicle }} · {{ driver.phone }}
              </p>

              <!-- AVAILABILITY -->
              <label class="mt-2 inline-flex cursor-pointer items-center gap-2 text-sm">

                <input
                  type="checkbox"
                  :checked="driver.isAvailable"
                  @change="toggleAvailability(driver)"
                  :disabled="loading"
                  class="h-4 w-4 accent-green-600"
                />

                <span
                  :class="driver.isAvailable
                    ? 'text-green-600'
                    : 'text-red-500'"
                >
                  {{ driver.isAvailable ? 'Available' : 'Unavailable' }}
                </span>

              </label>

            </div>

            <!-- ACTION BUTTONS -->
            <div class="flex gap-2">

              <button
                @click="editDriver(driver)"
                class="rounded-lg border border-slate-300 px-5 py-2 transition hover:bg-slate-100"
              >
                Edit
              </button>

              <button
                @click="removeDriver(driver)"
                class="rounded-lg border border-red-300 px-5 py-2 text-red-600 transition hover:bg-red-50"
              >
                Delete
              </button>

            </div>

          </div>

        </div>

        <!-- PAGINATION -->
        <div
          v-if="!loading && filteredDrivers.length > 0"
          class="mt-6 flex flex-wrap items-center justify-center gap-4"
        >

          <button
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="rounded-lg border border-slate-300 px-4 py-2 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Previous
          </button>

          <span class="text-sm text-slate-600">
            Page {{ currentPage }} of {{ totalPages }}
          </span>

          <button
            @click="changePage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="rounded-lg border border-slate-300 px-4 py-2 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next →
          </button>

        </div>

      </div>

    </div>

  </div>
</template>
