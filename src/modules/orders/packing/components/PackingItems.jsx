import { getPackLimit } from '../hooks/usePackingForm'

const rowGridClass =
  'grid grid-cols-[28px_minmax(160px,1.8fr)_60px_80px_80px_110px_110px]'
const inputClassName =
  'h-7 w-full min-w-0 rounded-md border border-slate-300 bg-white px-2 text-right text-xs font-medium text-slate-700 disabled:cursor-not-allowed disabled:bg-slate-50'

const HeaderCell = ({ children, className = '' }) => (
  <div
    className={`text-[8px] font-semibold uppercase tracking-wide text-slate-600 ${className}`}
  >
    {children}
  </div>
)

const StatusPill = ({ item }) => {
  const packed = Number(item.packed_qty) || 0
  const over = packed > getPackLimit(item)
  const short = item.qty - packed
  const cls =
    over || short > 0
      ? 'bg-red-100 text-red-700'
      : 'bg-green-100 text-green-700'
  const label = over ? 'Over limit' : short > 0 ? `Short by ${short}` : 'Full'
  return (
    <span
      className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold ${cls}`}
    >
      {label}
    </span>
  )
}

function PackingItems ({
  items = [],
  onQtyChange,
  readOnly = false,
  allowPartial = false
}) {
  return (
    <section className='flex h-full min-h-0 flex-col border border-slate-100 bg-white px-2.5 py-2 shadow-sm'>
      <div className='flex shrink-0 items-center justify-between pb-2'>
        <h2 className='text-sm font-semibold text-slate-800'>Order Items</h2>
        <span className='rounded-md bg-slate-50 px-2 py-1 text-[9px] font-semibold text-slate-500'>
          {items.length} Lines
        </span>
      </div>

      <div className='min-h-0 flex-1 overflow-y-auto overflow-x-hidden [scrollbar-width:none]'>
        <div
          className={`sticky top-0 z-10 items-center gap-2 border-b border-slate-100 bg-gray-100 px-2.5 py-2 ${rowGridClass}`}
        >
          <HeaderCell>#</HeaderCell>
          <HeaderCell>Product / Model</HeaderCell>
          <HeaderCell>Unit</HeaderCell>
          <HeaderCell className='text-right'>Ordered</HeaderCell>
          <HeaderCell className='text-right'>Reserved</HeaderCell>
          <HeaderCell className='text-right'>Packed Qty *</HeaderCell>
          <HeaderCell>Status</HeaderCell>
        </div>

        <div className='divide-y divide-slate-100'>
          {items.map((item, index) => (
            <div
              key={item.item_id}
              className={`items-center gap-2 px-2.5 py-2 ${rowGridClass}`}
            >
              <span className='text-xs font-semibold text-slate-500'>
                {index + 1}
              </span>
              <span className='truncate text-xs font-medium text-slate-700'>
                {item.name}
              </span>
              <span className='text-xs text-slate-600'>{item.unit}</span>
              <span className='text-right text-xs text-slate-700'>
                {item.qty}
              </span>
              <span className='text-right text-xs text-slate-700'>
                {item.reserved_qty ?? '-'}
              </span>
              <input
                type='number'
                min='0'
                value={item.packed_qty}
                disabled={readOnly || !allowPartial}
                onChange={e => onQtyChange(item.item_id, e.target.value)}
                className={inputClassName}
              />
              <StatusPill item={item} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default PackingItems
