import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import OrderItemsHeader from './OrderItemsHeader'
import OrderItemRow from './OrderItemRow'

const orderGrid =
  'grid grid-cols-[20px_minmax(190px,1fr)_82px_94px_50px_52px_52px_88px_28px]'

const createBlankRow = () => ({
  id: Date.now(),
  product_id: null,
  product: null,
  qty: 0,
  unitRate: 0,
  unit: '',
  discount: 0,
  gst: 0
})
const normalizeRows = (rows = []) =>
  Array.isArray(rows) && rows.length ? rows : [createBlankRow()]
const OrderItems = ({ defaultItems = [], onItemsChange, readOnly = false }) => {
  const [items, setItems] = useState(() => normalizeRows(defaultItems))
  const updateItems = updatedItems => {
    setItems(updatedItems)
    onItemsChange?.(updatedItems)
  }
  const handleFieldChange = (rowId, field, value) => {
    const numericFields = ['qty', 'unitRate', 'discount', 'gst']
    updateItems(
      items.map(item =>
        item.id === rowId
          ? {
              ...item,
              [field]:
                numericFields.includes(field) && value !== ''
                  ? Number(value)
                  : value
            }
          : item
      )
    )
  }
  const handleProductSelect = (rowId, product) => {
    updateItems(
      items.map(item =>
        item.id === rowId
          ? {
              ...item,
              product_id: product.product_id,
              product: product.product_name || product.product || '',
              item_code: product.item_code,
              product_images: product.product_images || '',
              company_id: product.company_id || '',
              unit: product.unit ?? '',
              unitRate: Number(product.sale_price) || 0,
              gst: Number(product.tax_rate) || 0,
              discount: Number(product.discount) || 0,
              qty: item.qty || 1
            }
          : item
      )
    )
  }
  const handleAddRow = () => {
    updateItems([...items, createBlankRow()])
  }
  const handleDeleteRow = rowId => {
    updateItems(items.filter(item => item.id !== rowId))
  }
  useEffect(() => {
    if (Array.isArray(defaultItems) && defaultItems.length > 0) {
      setItems(defaultItems)
      onItemsChange?.(defaultItems)
    }
  }, [defaultItems])

  useEffect(() => {
    if (!items.length) {
      updateItems([createBlankRow()])
    }
  }, [items])

  return (
    <ItemsTable
      items={items}
      readOnly={readOnly}
      handleAddRow={handleAddRow}
      handleFieldChange={handleFieldChange}
      handleDeleteRow={handleDeleteRow}
      handleProductSelect={handleProductSelect}
    />
  )
}

export function ItemsTable ({
  items,
  readOnly,
  invoice = false,
  handleAddRow,
  handleFieldChange,
  handleDeleteRow,
  handleProductSelect
}) {
  const rowGridClass = invoice
    ? 'grid grid-cols-[20px_minmax(190px,1fr)_82px_54px_50px_52px_90px_52px_88px]'
    : orderGrid

  return (
    <section className='flex h-full min-h-0 flex-col overflow-visible border border-slate-100 bg-white px-2.5 py-2 shadow-sm'>
      <div className='flex shrink-0 flex-wrap items-center justify-between gap-2 pb-2'>
        <h2 className='flex items-center gap-2 text-sm font-semibold text-slate-800'>
          {invoice ? 'Invoice Items' : 'Order Items'}
          <span className='rounded-full bg-blue-50 px-2 text-xs text-blue-700'>
            {invoice
              ? items.length
              : items.filter(item => item.product_id).length}
          </span>
        </h2>
        <div className='flex items-center gap-2'>
          {!readOnly && (
            <button
              type='button'
              onClick={handleAddRow}
              className='inline-flex h-6 items-center justify-center gap-1.5 rounded-md bg-blue-600 px-2.5 text-xs font-semibold text-white transition hover:bg-blue-700'
            >
              <Plus size={12} strokeWidth={2.5} />
              Add Product
            </button>
          )}
        </div>
      </div>

      <div className='min-h-0 flex-1 overflow-auto [scrollbar-width:thin]'>
        <div className='min-w-[740px]'>
          <OrderItemsHeader className={rowGridClass} invoice={invoice} />
          {!items.length && (
            <p className='py-6 text-center text-xs text-slate-500'>
              No items to display.
            </p>
          )}

          <div className='divide-y divide-slate-100'>
            {items.map((item, index) => (
              <OrderItemRow
                key={item.id ?? item.item_id ?? index}
                invoice={invoice}
                index={index}
                item={item}
                className={rowGridClass}
                handleDeleteRow={handleDeleteRow}
                handleFieldChange={handleFieldChange}
                handleProductSelect={handleProductSelect}
                readOnly={readOnly}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default OrderItems
