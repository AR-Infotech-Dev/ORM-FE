import { PackageOpen } from 'lucide-react'

const actions = {
  new: ['Create', 'bg-emerald-50 text-emerald-700'],
  existing: ['Existing', 'bg-blue-50 text-blue-700'],
  review: ['Review', 'bg-amber-50 text-amber-800'],
  conflicts: ['Conflict', 'bg-red-50 text-red-700']
}

export function previewRow (item) {
  const { key, status } = item
  return {
    item,
    key,
    status,
    action: actions[status] ?? actions.review,
    selectable: status === 'new' && item.selectable !== false,
    quantity:
      String(item.closing_quantity ?? '')
        .split('=')[0]
        .trim()
        .split(/\s+/)[0] || '-'
  }
}

export default function TallyImportTable ({
  items,
  total,
  selected,
  onToggle,
  productTypes,
  productUnits,
  assignments,
  onAssign,
  onSaveCode
}) {
  const rows = items ?? []
  const keys = rows.filter(row => row.selectable).map(row => row.key)
  const checkedCount = keys.filter(key => selected.has(key)).length
  const allChecked = keys.length > 0 && checkedCount === keys.length
  const emptyText =
    items == null
      ? 'Tally products will appear here when the preview loads.'
      : total
      ? 'No products match your filters.'
      : 'No stock items found in Tally.'

  return (
    <section aria-label='Import preview' className='px-4 pb-3'>
      <div className='flex flex-wrap items-center justify-between gap-2 py-2.5'>
        <h3 className='text-sm font-semibold text-slate-800'>Import Preview</h3>
        <div
          className='flex items-center gap-3 text-xs text-slate-500'
          aria-live='polite'
        >
          {items && (
            <span>
              Showing {rows.length} of {total}
            </span>
          )}
          <span className='rounded bg-blue-50 px-2 py-1 font-medium text-blue-700'>
            {selected.size} selected
          </span>
        </div>
      </div>
      <div className='max-h-[55dvh] overflow-auto scrollbar-thin rounded-md border border-slate-200'>
        <table className='w-full min-w-[1150px]! table-fixed text-left text-xs text-slate-700 [&_tr]:table-row!'>
          <colgroup>
            <col className='w-10' />
            <col />
            <col className='w-[208px]' />
            <col className='w-[100px]' />
            <col className='w-[90px]' />
            <col className='w-[150px]' />
            <col className='w-[96px]' />
            <col className='w-[52px]' />
            <col className='w-[80px]' />
            <col className='w-[100px]' />
          </colgroup>
          <thead className='table-header-group! bg-slate-100 text-slate-600'>
            <tr className='whitespace-nowrap [&>th]:bg-slate-100 [&>th]:h-9!'>
              <th className='w-10'>
                <input
                  type='checkbox'
                  aria-label='Select all eligible filtered products'
                  disabled={!keys.length}
                  checked={allChecked}
                  ref={node => {
                    if (node)
                      node.indeterminate = checkedCount > 0 && !allChecked
                  }}
                  onChange={event => onToggle(keys, event.target.checked)}
                />
              </th>
              <th>Product Name</th>
              <th>Product Category</th>
              <th>Item Code</th>
              <th>HSN</th>
              <th>ORM Unit</th>
              <th className='text-right!'>Sale Price</th>
              <th className='text-right!'>GST</th>
              <th className='text-right!'>Tally Qty</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody className='table-row-group! [&_td]:py-1.5! [&_td]:wrap-anywhere [&_td]:whitespace-normal!'>
            {rows.map(({ item, key, selectable, action, quantity }) => {
              const checked = selectable && selected.has(key)
              return (
                <tr key={key} className={checked ? '[&>td]:bg-blue-50!' : ''}>
                  <td className='w-10'>
                    <input
                      type='checkbox'
                      aria-label={`Select ${item.stock_item}`}
                      checked={checked}
                      disabled={!selectable}
                      onChange={event => onToggle([key], event.target.checked)}
                    />
                  </td>
                  <td className='font-medium text-slate-900 text-left'>
                    {item.stock_item || '-'}
                  </td>
                  <td>
                    {selectable ? (
                      <select
                        aria-label={`Category for ${item.stock_item}`}
                        value={assignments[key]?.product_type || ''}
                        onChange={event => onAssign([key], { product_type: event.target.value })}
                        className='block h-8 w-full min-w-0 rounded border border-slate-200 bg-white px-2 text-xs focus:border-blue-500 focus:outline-none aria-invalid:border-amber-500'
                        aria-invalid={checked && !assignments[key]?.product_type}
                      >
                        <option value=''>Select type</option>
                        {productTypes.map(type => (
                          <option
                            key={type.category_id}
                            value={type.category_id}
                          >
                            {type.categoryName}
                          </option>
                        ))}
                      </select>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td>{item.item_code || '-'}</td>
                  <td>{item.hsn || '-'}</td>
                  <td>
                    {selectable ? (
                      <select
                        aria-label={`Unit for ${item.stock_item}`}
                        value={assignments[key]?.product_unit || ''}
                        onChange={event => onAssign([key], { product_unit: event.target.value })}
                        className='block h-8 w-full min-w-0 rounded border border-slate-200 bg-white px-2 text-xs focus:border-blue-500 focus:outline-none aria-invalid:border-amber-500'
                        aria-invalid={checked && !assignments[key]?.product_unit}
                      >
                        <option value=''>Select Unit</option>
                        {productUnits.map(type => (
                          <option
                            key={type.category_id}
                            value={type.category_id}
                          >
                            {type.categoryName}
                          </option>
                        ))}
                      </select>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className='text-right tabular-nums'>{item.sale_price ?? '-'}</td>
                  <td className='text-right'>
                    {item.gst_rate == null ? '-' : `${item.gst_rate}%`}
                  </td>
                  <td
                    className='text-right font-semibold tabular-nums'
                    title={String(item.closing_quantity ?? '')}
                  >
                    {quantity} {item.unit}
                  </td>
                  <td>
                    {item.canSaveCode && onSaveCode ? (
                      <button
                        type='button'
                        onClick={() => onSaveCode(key)}
                        className='rounded border border-blue-200 px-2 py-1 text-blue-700 hover:bg-blue-50'
                      >
                        Save code
                      </button>
                    ) : (
                      <span
                        className={`whitespace-nowrap rounded px-2 py-1 font-medium ${action[1]}`}
                      >
                        {action[0]}
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
            {!rows.length && (
              <tr>
                <td colSpan={10} className='py-12 text-center text-slate-500'>
                  <PackageOpen
                    size={28}
                    className='mx-auto mb-2 text-slate-400'
                  />
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
