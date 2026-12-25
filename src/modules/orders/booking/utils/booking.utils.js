import { ordersModuleSchema } from '../data/module.schema'

export const normalizeOrderData = (order = {}) => ({
  ...ordersModuleSchema.form.initialValues,
  ...order
})

export const mapCartToOrderItems = items =>
  (items || []).map(item => ({
    id: `cart-${item.product_id}`,
    product_id: item.product_id,
    company_id: item.company_id,
    product_images: item.product_images,
    item_code: item.item_code,
    product: item.product_name,
    selectedOption: { value: item.product_id, label: item.product_name },
    qty: Number(item.qty),
    unit: item.unit,
    unitRate: item.unitRate,
    gst: item.gst,
    discount: item.discount,
    readyStock: item.readyStock
  }))
