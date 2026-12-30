// TODO: the cart store (Pinia). Keep the cart after a page refresh.

import { defineStore } from 'pinia'

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: JSON.parse(localStorage.getItem('cart') || '[]'),
  }),

  getters: {
    cartCount: (state) => {
      return state.items.reduce(
        (total, item) => total + item.quantity,
        0
      )
    },

    cartTotal: (state) => {
      return state.items.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      )
    },
  },

  actions: {
    saveCart() {
      localStorage.setItem('cart', JSON.stringify(this.items))
    },

    addToCart(menuItem) {
      const existingItem = this.items.find(
        item => item._id === menuItem._id
      )

      if (existingItem) {
        existingItem.quantity++
      } else {
        this.items.push({
          ...menuItem,
          quantity: 1,
        })
      }

      this.saveCart()
    },

    removeFromCart(id) {
      this.items = this.items.filter(
        item => item._id !== id
      )

      this.saveCart()
    },

    updateQuantity(id, quantity) {
      const item = this.items.find(
        item => item._id === id
      )

      if (item && quantity > 0) {
        item.quantity = quantity
      }

      this.saveCart()
    },

    clearCart() {
      this.items = []
      this.saveCart()
    },
  },
})
