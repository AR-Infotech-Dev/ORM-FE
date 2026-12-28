import { createSlice } from '@reduxjs/toolkit'

const cartSlice = createSlice({
  name: 'cart',
  initialState: { carts: {}, openKey: null },
  reducers: {
    loadCart (state, { payload: { key, items } }) {
      state.carts[key] ??= items
    },
    addToCart (state, { payload: { key, product } }) {
      const items = (state.carts[key] ??= [])
      const item = items.find(row => row.product_id === product.product_id)
      if (item) item.qty += 1
      else items.push({ ...product, qty: 1 })
    },
    updateQuantity (state, { payload: { key, product_id, qty } }) {
      const item = state.carts[key]?.find(row => row.product_id === product_id)
      if (item && Number.isFinite(qty) && qty > 0) item.qty = qty
    },
    removeFromCart (state, { payload: { key, product_id } }) {
      state.carts[key] = (state.carts[key] || []).filter(
        row => row.product_id !== product_id
      )
    },
    clearCart (state, { payload: key }) {
      state.carts[key] = []
    },
    setCartOpen (state, { payload }) {
      state.openKey = payload
    }
  }
})

export const {
  loadCart,
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  setCartOpen
} = cartSlice.actions
export const selectCartItems = (state, key) => state.cart.carts[key]
export const selectCartIsOpen = (state, key) =>
  !!key && state.cart.openKey === key
export default cartSlice.reducer
