import { toast } from 'react-toastify'
import { useEffect, useState } from 'react'
import { getOrderIdentifier } from '@modules/orders/shared/utils/order.utils'
import { mapCartToOrderItems, normalizeOrderData } from '../utils/booking.utils'
import {
  getOrderBookingDetails,
  saveOrderBooking,
  getDealerDetails
} from '../data/booking.service'
import { ordersModuleSchema } from '../data/module.schema'

const getOrderLinesToSave = (items = []) =>
  items.filter(item => Number(item.product_id || 0) > 0 || item.item_id)

const getInitialOrderValues = (loggedInUser = {}) => ({
  ...ordersModuleSchema.form.initialValues,
  order_date: new Date().toISOString().slice(0, 10),
  dealer_id:
    loggedInUser?.role_slug === 'dealer' ? loggedInUser?.reference_id : null
})

const mapApiOrderItems = (items = []) => {
  if (!Array.isArray(items)) return []

  return items.map((item, index) => ({
    id: item.item_id || `${item.order_id || 'order'}-${index}`,
    item_id: item.item_id || null,
    product_id: item.product_id || null,
    company_id: item.company_id,
    product_images: item.product_images,
    item_code: item.item_code,
    product:
      item.item_name ||
      item.product_name_snapshot ||
      item.product ||
      item.product_name ||
      null,
    qty: Number(item.qty || 0),
    unit: item.unit ?? '',
    product_unit: item.product_unit || '',
    unitRate: Number(item.rate ?? item.sale_price ?? item.unitRate ?? 0),
    readyStock: item.readyStock,
    gst: Number(item.gst ?? item.tax_rate ?? 0),
    discount: Number(item.discount || 0),
    amount: Number(item.amount || 0),
    tax_amount: Number(item.tax_amount || 0)
  }))
}

export const useOrderBookingForm = ({
  checkoutItems,
  isOpen,
  onClose,
  onAfterSave,
  selectedOrder,
  loggedInUser
}) => {
  const [loading, setLoading] = useState(false)
  const [fetchingOrder, setFetchingOrder] = useState(false)
  const [formData, setFormData] = useState(getInitialOrderValues(loggedInUser))
  const [initialOrderItems, setInitialOrderItems] = useState([])
  const [errors, setErrors] = useState({})
  const mode = selectedOrder ? 'edit' : 'create'
  const orderID = getOrderIdentifier(selectedOrder)
  const loggedInDealerId =
    loggedInUser?.role_slug === 'dealer' ? loggedInUser?.reference_id : null

  useEffect(() => {
    if (!isOpen) return undefined

    let isCurrent = true

    const loadForm = async () => {
      if (selectedOrder) {
        if (!orderID) return

        try {
          setFetchingOrder(true)
          const res = await getOrderBookingDetails(orderID)
          if (!isCurrent) return
          if (!res?.success) {
            throw new Error(res?.message || 'Unable to fetch order details')
          }

          const orderData = res?.data?.data || res?.data || {}
          setFormData(normalizeOrderData(orderData))
          const apiItems = orderData?.items || orderData?.order_items || []
          setInitialOrderItems(mapApiOrderItems(apiItems))
        } catch (error) {
          if (!isCurrent) return
          toast.error('Unable to fetch order details')
          setFormData(normalizeOrderData(selectedOrder))
          setInitialOrderItems(mapApiOrderItems(selectedOrder?.items))
        } finally {
          if (isCurrent) setFetchingOrder(false)
        }
        return
      }

      setFormData(getInitialOrderValues(loggedInUser))
      setErrors({})
      setInitialOrderItems(mapCartToOrderItems(checkoutItems))

      if (!loggedInDealerId) return

      try {
        setFetchingOrder(true)
        const dealerRes = await getDealerDetails({
          dealer_id: loggedInDealerId
        })
        if (!isCurrent) return
        if (!dealerRes?.success) {
          throw new Error(
            dealerRes?.message || 'Unable to fetch dealer details'
          )
        }

        const dealer = dealerRes?.data?.data || dealerRes?.data || {}
        const address = dealer.address || ''
        const credit_days = dealer.credit_days || null
        const payment_terms = credit_days ? `${credit_days} days` : '30 days'
        setFormData(current => ({
          ...current,
          dealer_id: loggedInDealerId,
          billing_address: dealer.billing_address || address,
          payment_terms: payment_terms,
          delivery_address: dealer.delivery_address || address
        }))
      } catch (error) {
        if (isCurrent)
          toast.error(error.message || 'Unable to fetch dealer details')
      } finally {
        if (isCurrent) setFetchingOrder(false)
      }
    }

    void loadForm()

    return () => {
      isCurrent = false
    }
  }, [
    isOpen,
    checkoutItems,
    selectedOrder,
    orderID,
    loggedInUser?.role_slug,
    loggedInDealerId
  ])

  const handleClose = () => {
    setFormData(getInitialOrderValues(loggedInUser))
    setInitialOrderItems([])
    setErrors({})
    onClose()
  }
  const handleChange = event => {
    const { name, value } = event.target
    setFormData(current => ({ ...current, [name]: value }))
  }
  const handleObjectSelect = (field, item) => {
    if (field?.name !== 'dealer_id') return
    const dealer = item?.original || item || {}
    const address = dealer.address || ''
    setFormData(current => ({
      ...current,
      billing_address: address,
      delivery_address: address
    }))
  }
  const handleSave = async ({
    items = [],
    summary = {},
    statusOverride
  } = {}) => {
    const orderLines = getOrderLinesToSave(items)
    if (!orderLines.length) {
      toast.error('Add at least one product with a valid quantity')
      return
    }
    if (orderLines.some(item => Number(item.product_id || 0) <= 0)) {
      toast.error('Select a product for every existing order line')
      return
    }
    if (orderLines.some(item => Number(item.qty || item.order_qty || 0) <= 0)) {
      toast.error('Product quantity must be greater than zero')
      return
    }

    const result = ordersModuleSchema.validationSchema.safeParse(formData)

    if (!result.success) {
      const newErrors = {}
      result.error.issues.forEach(item => {
        newErrors[item.path[0]] = item.message
      })
      setErrors(newErrors)
      return
    }

    try {
      setErrors({})
      setLoading(true)
      const payload = {
        order: {
          ...formData,
          dealer_id: formData.dealer_id,
          order_date: formData.order_date,
          subtotal: summary.subtotal || 0,
          tax_amount: summary.gstAmount || 0,
          total_amount: summary.grandTotal || 0,
          order_status: statusOverride || formData.order_status,
          payment_terms: formData.payment_terms || '',
          billing_address: formData.billing_address || '',
          delivery_address: formData.delivery_address || '',
          status: 'active'
        },
        items: orderLines.map(item => {
          const qty = Number(item.qty) || 0
          const rate = Number(item.unitRate) || 0
          const discount = Number(item.discount) || 0
          const gst = Number(item.gst) || 0
          const grossAmount = qty * rate
          const discountAmount = grossAmount * (discount / 100)
          const taxableAmount = grossAmount - discountAmount
          const gstAmount = taxableAmount * (gst / 100)
          const amount = taxableAmount + gstAmount

          return {
            item_id: item.item_id || null,
            product_id: Number(item.product_id),
            item_name:
              (typeof item.product === 'string'
                ? item.product
                : item.product?.product_name) ||
              item.product_name ||
              '',
            qty,
            unit: item.unit || '',
            rate,
            discount,
            tax_amount: gstAmount,
            amount,
            gst
          }
        }),
        summary
      }

      const res = await saveOrderBooking({ mode, orderID, payload })
      if (res.success) {
        toast.success(
          res?.message ||
            `Order ${mode === 'create' ? 'created' : 'updated'} successfully`
        )
        setFormData(getInitialOrderValues(loggedInUser))
        setInitialOrderItems([])
        onClose()
        onAfterSave?.()
        return
      }
      toast.error(res?.message || 'Something went wrong')
    } catch (error) {
      toast.error(error.message || 'Server error')
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    fetchingOrder,
    formData,
    initialOrderItems,
    errors,
    handleClose,
    handleChange,
    handleObjectSelect,
    handleSave
  }
}
