import { toast } from 'react-toastify'
import { useEffect, useMemo, useState } from 'react'
import {
  getPackingDetails,
  markOrderPacked,
  savePackingProgress
} from '../data/packing.service'
import { packingModuleSchema } from '../data/module.schema'

const num = v => Number(v) || 0
const toDate = v => (v ? String(v).slice(0, 10) : '')

// Tracked product asel tar reserved paryant, nahi tar order qty paryant
export const getPackLimit = item =>
  item.reserved_qty === null
    ? num(item.qty)
    : Math.min(num(item.qty), num(item.reserved_qty))

const mapItems = (items = []) =>
  items.map(item => {
    const limit = getPackLimit(item)
    const saved = num(item.packed_qty)
    return {
      item_id: item.item_id,
      product_id: item.product_id,
      name: item.item_name || '',
      unit: item.unit || '',
      qty: num(item.qty),
      reserved_qty: item.reserved_qty ?? null,
      packed_qty: saved > 0 ? saved : limit
    }
  })

export const usePackingForm = ({
  isOpen,
  onClose,
  onAfterSave,
  selectedOrder
}) => {
  const orderID = selectedOrder?.order_id
  const [fetching, setFetching] = useState(false)
  const [saving, setSaving] = useState(false)
  const [order, setOrder] = useState(null)
  const [formData, setFormData] = useState(
    packingModuleSchema.form.initialValues
  )
  const [items, setItems] = useState([])
  const [allowPartial, setAllowPartial] = useState(false)

  useEffect(() => {
    if (!isOpen || !orderID) return undefined
    let current = true

    const load = async () => {
      try {
        setFetching(true)
        const res = await getPackingDetails(orderID)
        if (!current) return
        if (!res?.success)
          throw new Error(res?.message || 'Unable to fetch order')
        const data = res?.data?.data || res?.data || {}
        setOrder(data)
        setAllowPartial(Boolean(data.allow_partial_packing))
        setItems(mapItems(data.items))
        setFormData({
          order_no: data.order_no || '',
          dealer_id: data.dealer?.dealer_id || data.dealer_id || '',
          dealer_name: data.dealer?.name || data.dealer_name || '',
          order_date: toDate(data.order_date),
          expected_delivery_date: toDate(data.expected_delivery_date),
          delivery_address: data.delivery_address || '',
          billing_address: data.billing_address || '',
          payment_terms: data.payment_terms || '',
          priority: data.priority || '',
          remarks: data.remarks || '',
          packing_note: ''
        })
      } catch (error) {
        if (current) toast.error(error.message || 'Unable to fetch order')
      } finally {
        if (current) setFetching(false)
      }
    }

    load()
    return () => {
      current = false
    }
  }, [isOpen, orderID])

  const handleChange = event => {
    const { name, value } = event.target
    setFormData(c => ({ ...c, [name]: value }))
  }

  const handleQtyChange = (itemId, value) =>
    setItems(list =>
      list.map(i =>
        i.item_id === itemId
          ? { ...i, packed_qty: value === '' ? '' : Number(value) }
          : i
      )
    )

  const summary = useMemo(() => {
    const totalQty = items.reduce((s, i) => s + num(i.qty), 0)
    const packedQty = items.reduce((s, i) => s + num(i.packed_qty), 0)
    const shortItems = items.filter(i => num(i.packed_qty) < num(i.qty)).length
    return { totalItems: items.length, totalQty, packedQty, shortItems }
  }, [items])

  const reset = () => {
    setOrder(null)
    setItems([])
    setFormData(packingModuleSchema.form.initialValues)
  }
  const handleClose = () => {
    reset()
    onClose()
  }

  const validate = ({ forPack }) => {
    for (const i of items) {
      const q = Number(i.packed_qty)
      if (!Number.isFinite(q) || q < 0)
        return `${i.name}: enter a valid packed quantity`
      if (q > getPackLimit(i))
        return `${i.name}: packed quantity cannot be more than ${getPackLimit(
          i
        )}`
    }
    if (!forPack) return ''
    if (!items.some(i => num(i.packed_qty) > 0)) return 'Pack at least one item'
    if (summary.shortItems > 0) {
      if (!allowPartial) return 'Pack the full quantity for every item'
      if (!String(formData.packing_note || '').trim())
        return 'Packing note is required when an item is short'
    }
    return ''
  }

  const submit = async mode => {
    const error = validate({ forPack: mode === 'pack' })
    if (error) {
      toast.error(error)
      return
    }
    const payload = {
      items: items.map(i => ({
        item_id: i.item_id,
        packed_qty: num(i.packed_qty)
      })),
      note: String(formData.packing_note || '').trim()
    }
    try {
      setSaving(true)
      const res =
        mode === 'pack'
          ? await markOrderPacked({ orderID, payload })
          : await savePackingProgress({ orderID, payload })
      if (!res?.success) {
        toast.error(res?.message || 'Something went wrong')
        return
      }
      toast.success(res?.message || 'Saved')
      if (mode === 'pack') {
        reset()
        onClose()
      }
      onAfterSave?.()
    } catch (e) {
      toast.error(e.message || 'Server error')
    } finally {
      setSaving(false)
    }
  }

  return {
    fetching,
    saving,
    order,
    formData,
    items,
    allowPartial,
    summary,
    handleClose,
    handleChange,
    handleQtyChange,
    handleSavePackedQty: () => submit('save'),
    handleMarkPacked: () => submit('pack')
  }
}
