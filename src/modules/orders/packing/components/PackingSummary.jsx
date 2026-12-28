import { CircleDot, Package, ShoppingCart } from 'lucide-react'

const Row = ({
  icon: Icon,
  label,
  value,
  valueClassName = 'text-slate-600'
}) => (
  <div className='flex items-center justify-between gap-4 py-1'>
    <div className='flex items-center gap-1.5'>
      <Icon size={13} strokeWidth={2} className='shrink-0 text-gray-600' />
      <span className='text-sm text-slate-600'>{label}</span>
    </div>
    <span className={`text-sm font-semibold ${valueClassName}`}>{value}</span>
  </div>
)

const Plain = ({ label, value }) => (
  <div className='flex items-center justify-between gap-4 py-1'>
    <span className='text-sm text-slate-900'>{label}</span>
    <span className='text-sm font-bold text-slate-800'>{value}</span>
  </div>
)

function PackingSummary ({
  orderNo = '-',
  statusLabel = '',
  totalItems = 0,
  totalQty = 0,
  packedQty = 0,
  shortItems = 0
}) {
  return (
    <aside className='w-full px-3 py-2 shadow-xs'>
      <h2 className='mb-1.5 text-sm font-bold text-[#373B41FF]'>
        Packing Summary
      </h2>
      <div className='grid items-start gap-6 md:grid-cols-2'>
        <div className='h-full rounded-sm bg-slate-50 p-2 md:pr-6'>
          <Row
            icon={CircleDot}
            label='Order No'
            value={orderNo}
            valueClassName='text-blue-500'
          />
          <Row icon={Package} label='Total Items' value={totalItems} />
          <Row icon={ShoppingCart} label='Status' value={statusLabel} />
        </div>
        <div className='flex flex-col gap-1 rounded-sm bg-slate-50 p-2'>
          <div className='px-2'>
            <Plain label='Total Ordered Qty' value={totalQty} />
            <Plain label='Total Packed Qty' value={packedQty} />
            <Plain label='Short Items' value={shortItems} />
          </div>
          <div className='flex justify-between bg-green-100 px-2 py-1'>
            <span className='text-[12px] font-bold text-green-800'>Packed</span>
            <span className='mt-0.5 text-[13px] font-bold text-green-700'>
              {packedQty} of {totalQty}
            </span>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default PackingSummary
