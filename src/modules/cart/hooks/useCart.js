import { useEffect, useMemo } from 'react'
import { toast } from 'react-toastify'
import { useAuth } from '@/auth/components/AuthProvider'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { buildOrderSummary } from '@modules/orders/shared/utils/order.utils'
import { getCartKey, readCart, stockLimit } from '../utils/cart.utils'
import * as cart from '../data/cart.slice'

const empty = []

export function useCart () {
  const { loggedInUser } = useAuth()
  const dispatch = useAppDispatch()
  const key = getCartKey(loggedInUser)
  const items = useAppSelector(state => cart.selectCartItems(state, key))
  const cartIsOpen = useAppSelector(state => cart.selectCartIsOpen(state, key))
  const cartItems = items || empty
  const summary = useMemo(() => buildOrderSummary(cartItems), [cartItems])

  useEffect(() => {
    if (!key) return
    if (!items) {
      dispatch(cart.loadCart({ key, items: readCart(key) }))
      return
    }
    try {
      if (items.length) localStorage.setItem(key, JSON.stringify(items))
      else localStorage.removeItem(key)
    } catch {
      // Redux keeps the cart usable when browser storage is unavailable.
    }
  }, [key, items, dispatch])

  const getCartItem = id =>
    cartItems.find(item => item.product_id === Number(id))

  function handleAddToCart (row) {
    if (!key || !Number(row?.product_id)) return
    if (
      row.company_id &&
      Number(row.company_id) !== Number(loggedInUser.company_id)
    )
      return
    const product_id = Number(row.product_id)
    if ((getCartItem(product_id)?.qty || 0) + 1 > stockLimit(row)) {
      return toast.warning('Not enough stock available')
    }
    if (
      row.status === 'inactive' ||
      !Number.isFinite(Number(row.sale_price)) ||
      Number(row.sale_price) <= 0
    ) {
      return toast.warning('Product or price unavailable')
    }
    const product = {
      product_id,
      product_name: row.product_name,
      product_images: row.product_images,
      item_code: row.item_code,
      unit: row.unit,
      company_id: row.company_id,
      unitRate: Number(row.sale_price),
      gst: Number(row.tax_rate) || 0,
      discount: Number(row.discount) || 0,
      track_stock: row.track_stock,
      available_stock: row.available_stock,
      readyStock: Number(row.available_stock) || 0
    }
    dispatch(cart.addToCart({ key, product }))
  }

  function handleRemoveFromCart (id) {
    if (key) dispatch(cart.removeFromCart({ key, product_id: Number(id) }))
  }

  function handleUpdateQuantity (id, value) {
    const item = getCartItem(id)
    const qty = Number(value)
    if (!item || !Number.isFinite(qty) || qty < 0) return
    if (qty === 0) return handleRemoveFromCart(id)
    if (qty > stockLimit(item))
      return toast.warning('Not enough stock available')
    dispatch(cart.updateQuantity({ key, product_id: item.product_id, qty }))
  }

  return {
    cartItems,
    cartIsOpen,
    summary,
    cartCount: cartItems.length,
    canUseCart: !!key,
    getCartItem,
    handleAddToCart,
    handleUpdateQuantity,
    handleRemoveFromCart,
    handleClearCart: () => key && dispatch(cart.clearCart(key)),
    openCart: () => key && dispatch(cart.setCartOpen(key)),
    closeCart: () => dispatch(cart.setCartOpen(null))
  }
}
