<template>
  <nav class="flex flex-wrap gap-4 border-b-2 border-black p-4 font-bold">
    <RouterLink to="/">Restaurants</RouterLink>
    <RouterLink to="/cart">Cart</RouterLink>
    <RouterLink to="/orders">My orders</RouterLink>
    <RouterLink to="/staff/orders">Order desk</RouterLink>
    <RouterLink to="/staff/restaurants">Manage restaurants</RouterLink>
    <RouterLink to="/staff/drivers">Drivers</RouterLink>
  </nav>
  <main class="mx-auto max-w-4xl p-4">
    <RouterView />
  </main>
</template>
