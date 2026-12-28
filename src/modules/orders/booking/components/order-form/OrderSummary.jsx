import { CircleDot, Package, ShoppingCart } from 'lucide-react'
import {
  formatCurrency,
  formatNumber
} from '@modules/orders/shared/utils/currency.utils'

const SummaryRow = ({
  icon: Icon,
  label,
  value,
  valueClassName = 'text-slate-600'
}) => (
  <div className='flex items-center justify-between gap-4 py-1'>
    <div className='flex min-w-0 items-center gap-1.5'>
      <Icon size={13} strokeWidth={2} className='shrink-0 text-gray-600' />
      <span className='truncate text-xs font-normal leading-4.5 text-slate-600'>
        {label}
      </span>
    </div>
    <span
      className={`shrink-0 text-xs font-semibold leading-4.5 ${valueClassName}`}
    >
      {value}
    </span>
  </div>
)

const PriceRow = ({ label, value }) => (
  <div className='flex items-center justify-between gap-4 py-1'>
    <span className='text-xs font-normal leading-4.5 text-slate-900'>
      {label}
    </span>
    <span className='text-xs font-bold leading-4.5 text-slate-800'>
      {formatCurrency(value)}
    </span>
  </div>
)

function OrderSummary ({
  orderNo = 'Auto Generated',
  totalItems = 0,
  totalQty = 0,
  subtotal = 0,
  discountAmount = 0,
  gstAmount = 0,
  grandTotal = 0
}) {
  return (
    <aside className='min-h-0 w-full px-3 py-2 shadow-xs'>
      <div className='mb-1.5 flex items-center justify-between gap-3'>
        <h2 className='text-sm font-semibold text-slate-800'>Order Summary</h2>
      </div>

      <div className='grid items-start gap-3 tabular-nums md:grid-cols-2'>
        <div className='h-full rounded-sm bg-slate-50 p-2 md:pr-6'>
          <SummaryRow
            icon={CircleDot}
            label='Order No'
            value={orderNo}
            valueClassName='text-blue-500'
          />
          <SummaryRow
            icon={ShoppingCart}
            label='Total Qty'
            value={formatNumber(totalQty)}
          />
          <SummaryRow
            icon={Package}
            label='Total Items'
            value={formatNumber(totalItems)}
          />
        </div>

        <div className='flex flex-col gap-1'>
          <div className='px-2'>
            <PriceRow label='Subtotal' value={subtotal + discountAmount} />
            <PriceRow label='Discount' value={-discountAmount || 0} />
            <PriceRow label='GST' value={gstAmount} />
          </div>
          <div className='flex justify-between rounded-md bg-emerald-50 px-2 py-1'>
            <span className='text-[12px] font-bold text-green-800'>
              Grand Total
            </span>
            <span className='text-[13px] font-bold text-green-700'>
              {formatCurrency(grandTotal)}
            </span>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default OrderSummary
