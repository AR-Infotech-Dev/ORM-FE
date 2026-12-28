import { toast } from 'react-toastify'
import { useEffect, useState } from 'react'
import {
  createInvoice,
  getInvoiceDetails,
  getInvoicePreview,
  getPackedOrders
} from '../data/invoice.service'

const num = v => Number(v) || 0
const toDate = v => (v ? String(v).slice(0, 10) : '')
const todayStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(d.getDate()).padStart(2, '0')}`
}

const initialForm = () => ({
  order_id: '',
  invoice_date: todayStr(),
  remarks: ''
})

// Preview ani invoice details donhi cha response ek ch shape madhe asava
const normalizeDoc = (data = {}) => ({
  syncStatus: data.tally_sync_status,
  syncError: data.tally_sync_error,
  requestId: data.tally_request_id,
  voucherNo: data.tally_voucher_no,
  invoice_no: data.invoice_no || '',
  order_no: data.order_no || '',
  dealer_name: data.dealer_name || data.dealer?.name || '',
  dealer_gstin: data.dealer_gstin || data.dealer?.gstin || '',
  payment_terms: data.payment_terms || '',
  due_date: toDate(data.due_date),
  gst_type: data.gst_type || 'cgst_sgst',
  billing_address: data.billing_address || '',
  items: (data.items || []).map(i => ({
    item_id: i.item_id,
    product_id: i.product_id,
    company_id: i.company_id,
    product_images: i.product_images,
    item_code: i.item_code,
    product: i.item_name || '-',
    unit: i.unit || '',
    qty: num(i.qty),
    unitRate: num(i.rate),
    discount: num(i.discount),
    taxable_amount: num(i.taxable_amount),
    gst: num(i.gst),
    amount: num(i.amount)
  })),
  summary: {
    subtotal: num(data.summary?.subtotal),
    discount_amount: num(data.summary?.discount_amount),
    cgst_amount: num(data.summary?.cgst_amount),
    sgst_amount: num(data.summary?.sgst_amount),
    igst_amount: num(data.summary?.igst_amount),
    round_off: num(data.summary?.round_off),
    grand_total: num(data.summary?.grand_total),
    outstanding_after: num(data.summary?.outstanding_after)
  }
})

export const useInvoiceForm = ({
  isOpen,
  onClose,
  onAfterSave,
  selectedInvoice
}) => {
  const invoiceID = selectedInvoice?.invoice_id
  const isView = Boolean(invoiceID)

  const [fetching, setFetching] = useState(false)
  const [saving, setSaving] = useState(false)
  const [packedOrders, setPackedOrders] = useState([])
  const [formData, setFormData] = useState(initialForm())
  const [doc, setDoc] = useState(null)
  const [errors, setErrors] = useState({})

  // 1. Open: view madhe invoice load, create madhe packed orders load
  useEffect(() => {
    if (!isOpen) return undefined
    let current = true

    const load = async () => {
      try {
        setFetching(true)
        setDoc(null)
        if (isView) {
          const res = await getInvoiceDetails(invoiceID)
          if (!current) return
          if (!res?.success)
            throw new Error(res?.message || 'Unable to fetch invoice')
          const data = res?.data?.data || res?.data || {}
          setDoc(normalizeDoc(data))
          setFormData({
            order_id: data.order_id || '',
            invoice_date: toDate(data.invoice_date),
            remarks: data.remarks || ''
          })
          return
        }
        setFormData(initialForm())
        setDoc(null)
        setErrors({})
        const res = await getPackedOrders()
        if (!current) return
        if (!res?.success)
          throw new Error(res?.message || 'Unable to fetch packed orders')
        setPackedOrders(res?.data?.data || res?.data || [])
      } catch (error) {
        if (current) toast.error(error.message || 'Something went wrong')
      } finally {
        if (current) setFetching(false)
      }
    }

    load()
    return () => {
      current = false
    }
  }, [isOpen, invoiceID])

  // 2. Create: order ya invoice date badalla ki server kadun preview ghe
  useEffect(() => {
    if (!isOpen || isView || !formData.order_id || !formData.invoice_date)
      return undefined
    let current = true

    const loadPreview = async () => {
      try {
        setFetching(true)
        const res = await getInvoicePreview({
          order_id: formData.order_id,
          invoice_date: formData.invoice_date
        })
        if (!current) return
        if (!res?.success)
          throw new Error(res?.message || 'Unable to build invoice preview')
        setDoc(normalizeDoc(res?.data?.data || res?.data || {}))
      } catch (error) {
        if (current) {
          setDoc(null)
          toast.error(error.message || 'Unable to build invoice preview')
        }
      } finally {
        if (current) setFetching(false)
      }
    }

    loadPreview()
    return () => {
      current = false
    }
  }, [isOpen, isView, formData.order_id, formData.invoice_date])

  const reset = () => {
    setFormData(initialForm())
    setDoc(null)
    setErrors({})
  }
  const handleClose = () => {
    reset()
    onClose()
  }

  const handleChange = event => {
    const { name, value } = event.target
    setFormData(c => ({ ...c, [name]: value }))
    if (name === 'order_id') setDoc(null)
  }

  const validate = () => {
    const next = {}
    if (!formData.order_id) next.order_id = 'Select a packed order'
    if (!formData.invoice_date) next.invoice_date = 'Invoice date is required'
    else if (formData.invoice_date > todayStr())
      next.invoice_date = 'Invoice date cannot be in the future'
    if (!doc?.items?.length)
      next.order_id = next.order_id || 'This order has no items to invoice'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleCreate = async () => {
    if (!validate()) return
    try {
      setSaving(true)
      const res = await createInvoice({
        order_id: Number(formData.order_id),
        invoice_date: formData.invoice_date,
        remarks: String(formData.remarks || '').trim()
      })
      if (!res?.success) {
        toast.error(res?.message || 'Something went wrong')
        return
      }
      toast.success(res?.message || 'Invoice created successfully')
      reset()
      onClose()
      onAfterSave?.()
    } catch (error) {
      toast.error(error.message || 'Server error')
    } finally {
      setSaving(false)
    }
  }

  return {
    isView,
    fetching,
    saving,
    packedOrders,
    formData,
    doc,
    errors,
    handleClose,
    handleChange,
    handleCreate
  }
}
