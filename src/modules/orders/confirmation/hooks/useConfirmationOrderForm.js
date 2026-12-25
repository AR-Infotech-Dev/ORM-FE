import { toast } from 'react-toastify'
import { useEffect, useState } from 'react'
import { getOrderIdentifier } from '@modules/orders/shared/utils/order.utils'
import { normalizeOrderData } from '../utils/orders.utils'
import { getConfirmationOrderDetails } from '../data/confirmation.service'
import { ordersModuleSchema } from '../data/module.schema'

const mapApiOrderItems = (items = []) => {
  if (!Array.isArray(items)) return []

  return items.map((item = {}) => ({
    item_id: item.item_id ?? null,
    product_id: item.product_id || null,
    product_images: item.product_images || null,
    company_id: item.company_id || null,
    item_code: item.item_code || null,
    product_name_snapshot: item.product_name_snapshot ?? null,
    product: item.product_name || item.item_name || '',
    qty: Number(item.qty || 0),
    available_stock: Number(item.available_stock || 0),
    unit: item.product_unit || item.unit || '',
    unitRate: Number(item.rate || item.sale_price || 0),
    gst: Number(item.tax_rate || 0),
    discount: Number(item.discount || 0),
    amount: Number(item.amount || 0),
    tax_amount: Number(item.tax_amount || 0)
  }))
}

export const useConfirmationOrderForm = ({
  isOpen,
  onClose,
  selectedOrder
}) => {
  const [fetchingOrder, setFetchingOrder] = useState(false)
  const [formData, setFormData] = useState(
    ordersModuleSchema.form.initialValues
  )
  const [initialOrderItems, setInitialOrderItems] = useState([])
  const orderID = getOrderIdentifier(selectedOrder)

  useEffect(() => {
    const fetchOrderDetails = async () => {
      if (!isOpen || !orderID) return
      try {
        setFetchingOrder(true)
        const res = await getConfirmationOrderDetails(orderID)
        if (!res?.success) {
          toast.error(res?.message || 'Unable to fetch order details')
          return
        }
        const orderData = res?.data || {}
        console.log('orderData : ', orderData)
        setFormData(normalizeOrderData(orderData))
        setInitialOrderItems(mapApiOrderItems(orderData?.items))
      } catch (error) {
        toast.error(error.message || 'Unable to fetch order details')
        setFormData(normalizeOrderData(selectedOrder))
        setInitialOrderItems(mapApiOrderItems(selectedOrder?.items))
      } finally {
        setFetchingOrder(false)
      }
    }

    if (selectedOrder && isOpen) {
      fetchOrderDetails()
      return
    }

    setFormData(ordersModuleSchema.form.initialValues)
    setInitialOrderItems([])
  }, [selectedOrder, isOpen, orderID])

  const handleClose = () => {
    setFormData(ordersModuleSchema.form.initialValues)
    setInitialOrderItems([])
    onClose()
  }

  return {
    fetchingOrder,
    formData,
    initialOrderItems,
    handleClose
  }
}
