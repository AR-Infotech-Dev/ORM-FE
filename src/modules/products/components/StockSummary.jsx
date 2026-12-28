import React from 'react'
import { ChevronRight } from 'lucide-react'
import { formatNumber } from '@modules/orders/shared/utils/currency.utils'

const StockSummary = ({
  total = 0,
  reserved = 0,
  available = 0,
  isReadOnly = true,
  onAdjustStock
}) => {
  return (
    <div className='w-full rounded-xs border-l border-l-slate-200 bg-slate-50 px-3 py-2'>
      {/* Header */}
      <div className='mb-1.5 flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <span className='text-sm font-semibold text-slate-700'> Stock Summary </span>
          {/* <span className='flex h-[14px] min-w-[14px] items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-semibold text-white'>
            4
          </span> */}
        </div>
        {isReadOnly && (
          <span className='text-[8px] text-slate-400'>Read-only</span>
        )}
      </div>

      {/* Stock Details */}
      <div className='grid grid-cols-3 gap-3'>
        <div>
          <p className='text-[9px] text-slate-500'>Total</p>
          <p className='text-lg font-bold leading-6 text-slate-800'>{ formatNumber(total)}</p>
        </div>

        <div>
          <p className='text-[9px] text-slate-500'>Reserved</p>
          <p className='text-lg font-bold leading-6 text-amber-700'>
            {formatNumber(reserved)}
          </p>
        </div>

        <div>
          <p className='text-[9px] text-slate-500'>Available</p>
          <p className='text-lg font-bold leading-6 text-green-700'>
            {formatNumber(available)}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className='mt-1.5  flex items-center justify-between'>
        {available > 0 && (<span className='rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-700'> In Stock </span>)}
        {available == 0 && (<span className='rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-700'> Out Of Stock </span>)}
        {/* {!isReadOnly && (
          <button type='button' onClick={onAdjustStock} className='flex items-center gap-0.5 text-[6px]! font-medium text-blue-600 transition-colors hover:text-blue-800' >
            Adjust Stock
            <ChevronRight size={14} />
          </button>
        )} */}

        {/* {isReadOnly && onAdjustStock && (
          <button
            type='button'
            onClick={onAdjustStock}
            className='flex items-center gap-0.5 text-[9px]! font-medium text-blue-600 hover:text-blue-800'
          >
            Adjust Stock
            <ChevronRight size={14} />
          </button>
        )} */}
      </div>
    </div>
  )
}

export default StockSummary
