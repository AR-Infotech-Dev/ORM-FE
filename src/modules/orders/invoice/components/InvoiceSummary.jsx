import { CircleDot, Package, ShoppingCart } from 'lucide-react'
import {
  formatCurrency,
  formatNumber
} from '@modules/orders/shared/utils/currency.utils'

const Row = ({
  icon: Icon,
  label,
  value,
  valueClassName = 'text-slate-600'
}) => (
  <div className='flex items-center justify-between gap-4 py-1'>
    <div className='flex min-w-0 items-center gap-1.5'>
      <Icon size={13} strokeWidth={2} className='shrink-0 text-gray-600' />
      <span className='truncate text-sm text-slate-600'>{label}</span>
    </div>
    <span className={`shrink-0 text-sm font-semibold ${valueClassName}`}>
      {value}
    </span>
  </div>
)

const PriceRow = ({ label, value }) => (
  <div className='flex items-center justify-between gap-4 py-1'>
    <span className='text-sm text-slate-900'>{label}</span>
    <span className='text-sm font-bold text-slate-800'>
      {formatCurrency(value)}
    </span>
  </div>
)

// Sagle items cha GST same asel tarach % dakhva (CGST = SGST = half)
const halfRate = items => {
  const rates = [...new Set(items.map(i => i.gst))]
  return rates.length === 1 ? ` (${rates[0] / 2}%)` : ''
}
const fullRate = items => {
  const rates = [...new Set(items.map(i => i.gst))]
  return rates.length === 1 ? ` (${rates[0]}%)` : ''
}

function InvoiceSummary ({ invoiceNo, orderNo, items = [], gstType, summary }) {
  const totalQty = items.reduce((s, i) => s + i.qty, 0)
  const isIgst = gstType === 'igst'

  return (
    <aside className='w-full px-3 py-2 shadow-xs'>
      <h2 className='mb-1.5 text-sm font-bold text-[#373B41FF]'>
        Invoice Summary
      </h2>
      <div className='grid items-start gap-6 md:grid-cols-2'>
        <div className='h-full rounded-sm bg-slate-50 p-2 md:pr-6'>
          <Row
            icon={CircleDot}
            label='Invoice No'
            value={invoiceNo || 'Auto Generated'}
            valueClassName='text-blue-500'
          />
          <Row
            icon={CircleDot}
            label='Order No'
            value={orderNo || '-'}
            valueClassName='text-blue-500'
          />
          <Row
            icon={ShoppingCart}
            label='Total Qty'
            value={formatNumber(totalQty)}
          />
          <Row
            icon={Package}
            label='Total Items'
            value={formatNumber(items.length)}
          />

        </div>

        <div className='flex flex-col gap-1 rounded-sm bg-slate-50 p-2'>
          <div className='px-2'>
            <PriceRow label='Subtotal' value={summary.subtotal} />
            <PriceRow label='Discount' value={summary.discount_amount} />
            {isIgst ? (
              <PriceRow
                label={`IGST${fullRate(items)}`}
                value={summary.igst_amount}
              />
            ) : (
              <>
                <PriceRow
                  label={`CGST${halfRate(items)}`}
                  value={summary.cgst_amount}
                />
                <PriceRow
                  label={`SGST${halfRate(items)}`}
                  value={summary.sgst_amount}
                />
              </>
            )}
            <PriceRow label='Round-off' value={summary.round_off} />
          </div>
          <div className='flex justify-between bg-green-100 px-2 py-1'>
            <span className='text-[12px] font-bold text-green-800'>
              Grand Total
            </span>
            <span className='mt-0.5 text-[13px] font-bold text-green-700'>
              {formatCurrency(summary.grand_total)}
            </span>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default InvoiceSummary
