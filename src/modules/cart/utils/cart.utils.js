export function getCartKey (user) {
  if (!user?.company_id || !user.user_id) return null
  const key = `cart:${user.company_id}:${user.user_id}`
  if (['salesman', 'sales_person', 'salesperson'].includes(user.role_slug)) return key
  if (['dealer', 'dealer_user'].includes(user.role_slug) && Number(user.reference_id) > 0)
    return `${key}:${user.reference_id}`
  return null
}

export function readCart (key) {
  try {
    const items = JSON.parse(localStorage.getItem(key))
    return Array.isArray(items)
      ? items.filter(item => item?.product_id && Number.isFinite(item.qty) && item.qty > 0)
      : []
  } catch {
    return []
  }
}

export function stockLimit (product) {
  if (product.track_stock === 'no' || product.available_stock == null) return Infinity
  return Number(product.available_stock) || 0
}
