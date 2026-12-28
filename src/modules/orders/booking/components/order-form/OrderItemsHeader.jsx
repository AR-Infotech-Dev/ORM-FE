const HeaderCell = ({ children, className = '' }) => (
  <div
    className={`text-[10px] font-semibold uppercase tracking-wide text-slate-600 ${className}`}
  >
    {children}
  </div>
)

function OrderItemsHeader ({ className, invoice }) {
  return (
    <div
      className={`sticky top-0 z-10 items-center gap-2 border-b border-slate-100 rounded-md bg-slate-50 text-center px-2.5 py-2 ${className}`}
    >
      <HeaderCell>#</HeaderCell>
      <HeaderCell className='text-left'>
        Product / Model {!invoice && <span className='text-red-400'>*</span>}
      </HeaderCell>
      <HeaderCell className='text-right'>
        Rate {!invoice && <span className='text-red-400'>*</span>}
      </HeaderCell>
      <HeaderCell>
        Qty {!invoice && <span className='text-red-400'>*</span>}
      </HeaderCell>
      <HeaderCell>Unit</HeaderCell>
      <HeaderCell>Disc %</HeaderCell>
      {invoice && <HeaderCell className='text-right'>Taxable</HeaderCell>}
      <HeaderCell>GST %</HeaderCell>
      <HeaderCell className='text-right'>Amount</HeaderCell>
      {!invoice && <HeaderCell className='sr-only'>Action</HeaderCell>}
    </div>
  )
}

export default OrderItemsHeader
