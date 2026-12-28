export const gstOptions = [0, 5, 12, 18, 28]

export const getOrderIdentifier = order => order?.order_id

export const getOrderLineAmounts = (item = {}) => {
  const qty = Number(item.qty) || 0
  const rate = Number(item.unitRate) || 0
  const grossAmount = qty * rate
  const discountAmount = grossAmount * ((Number(item.discount) || 0) / 100)
  const taxableAmount = grossAmount - discountAmount
  const gstAmount = taxableAmount * ((Number(item.gst) || 0) / 100)

  return {
    qty,
    discountAmount,
    taxableAmount,
    gstAmount,
    total: taxableAmount + gstAmount
  }
}

export const getLineValue = item => getOrderLineAmounts(item).total

export const buildOrderSummary = (items = [], orderHeader = {}) =>
  items.reduce(
    (summary, item) => {
      const { qty, discountAmount, taxableAmount, gstAmount, total } =
        getOrderLineAmounts(item)
      const readyStock = Number(item.readyStock) || 0

      summary.totalItems += item.product_id || item.product ? 1 : 0
      summary.totalQty += qty
      summary.readyQty += Math.min(qty, readyStock)
      summary.pendingQty += Math.max(qty - readyStock, 0)
      summary.subtotal += taxableAmount
      summary.discountAmount += discountAmount
      summary.gstAmount += gstAmount
      summary.grandTotal += total

      return summary
    },
    {
      orderNo: orderHeader.order_no || 'Auto Generated',
      totalItems: 0,
      totalQty: 0,
      readyQty: 0,
      pendingQty: 0,
      subtotal: 0,
      discountAmount: 0,
      gstAmount: 0,
      grandTotal: 0
    }
  )
