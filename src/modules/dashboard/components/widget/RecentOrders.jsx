import OrderHistory from '@modules/orders/booking/components/OrderHistory'
import { getInitials } from '@/utils/common'
import { ArrowRight, Copy, CopyCheck, ChevronRight } from 'lucide-react'
import React, { useState } from 'react'
function RecentOrders ({ recent_orders = [], statusClasses = {} }) {
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [copiedId, setCopiedId] = useState(null)

  const handleCopy = (e, id) => {
    e.stopPropagation() // Row click event trigger hou naye mhanun
    navigator.clipboard.writeText(id)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }
  return (
    <section className='flex h-[277px] p-0.5 min-h-0 max-h-[277px] flex-col rounded-sm border border-slate-100 bg-white shadow-sm'>
      <div className='flex items-center justify-between px-3 py-2'>
        <div className='flex items-center gap-3'>
          <h2 className='text-[13px] font-semibold text-slate-900'>
            Recent Orders
          </h2>
          <span className='rounded-full bg-slate-100 px-2.5 py-0.5 text-[8px] font-medium text-slate-600'>
            {recent_orders.length} orders
          </span>
        </div>
        <button
          type='button'
          className='inline-flex items-center gap-1.5 text-[10px]! font-medium text-blue-600 transition-colors hover:text-blue-700'
        >
          View All
          <ArrowRight size={10} />
        </button>
        {/* <button className='text-xs font-medium text-blue-600'>View All</button> */}
      </div>

      <div className='w-full min-h-0 flex-1 overflow-y-auto overflow-x-auto scrollbar-none'>
        <table className='recent-orders-table w-full min-w-full table-fixed text-left'>
          <colgroup>
            <col className='w-[23%]' />
            <col className='w-[31%]' />
            <col className='w-[16%]' />
            <col className='w-[13%]' />
            <col className='w-[13%]' />
            <col className='w-[6%]' />
          </colgroup>
          <thead className='sticky top-0 z-10 bg-slate-50'>
            <tr className='border-y border-slate-100 bg-slate-50/50 w-full!'>
              <th className='w-[23%] whitespace-nowrap px-3 py-2 text-[8px]! font-medium text-slate-600'>
                {' '}
                Order No.{' '}
              </th>
              <th className='w-[31%] px-2 py-2 text-[8px]! font-medium text-slate-600'>
                {' '}
                Dealer Name{' '}
              </th>
              <th className='w-[16%] whitespace-nowrap text-right! px-2 py-2 text-[8px]! font-medium text-slate-600'>
                {' '}
                Value{' '}
              </th>
              <th className='w-[13%] whitespace-nowrap px-2 py-2 text-[8px]! font-medium text-center! text-slate-600'>
                {' '}
                Status{' '}
              </th>
              <th className='w-[13%] whitespace-nowrap px-3 py-2 text-[8px]! font-medium text-slate-600 text-right!'>
                {' '}
                Date{' '}
              </th>
              <th className='w-[6%] whitespace-nowrap px-3 py-2 text-[8px]! font-medium text-slate-600'></th>
            </tr>
          </thead>

          <tbody>
            {!recent_orders.length && (
              <tr>
                <td
                  colSpan={5}
                  className='p-4 text-center text-xs text-slate-500'
                >
                  No orders yet
                </td>
              </tr>
            )}
            {recent_orders.map(order => (
              <tr
                  key={order.id ?? order.orderNo}
                  onClick={() => setSelectedOrder({ order_id: order.id, order_no: order.orderNo })}
                  className='group cursor-pointer hover:bg-slate-50 border-t border-slate-50 last:border-0 w-full! h-10'
                >
                  <td className='whitespace-nowrap px-3 py-2 text-[10px]! font-medium text-blue-600'>
                    <div className='flex items-center gap-2'>
                      <span className='font-mono text-xs font-medium text-slate-700 group-hover:text-blue-600'>
                        {order.orderNo}
                      </span>
                      <button
                        type='button'
                        onClick={e => handleCopy(e, order.orderNo)}
                        title='Copy Order ID'
                        className='rounded p-1 text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-600'
                      >
                        {copiedId === order.orderNo ? (
                          <CopyCheck className='h-3.5 w-3.5 text-emerald-600' />
                        ) : (
                          <Copy className='h-3.5 w-3.5' />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className='truncate px-2 py-2 text-[10px]! text-slate-600'>
                    <div className='flex items-center gap-2'>
                      <div className='flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-semibold text-white'>
                        {getInitials(order.dealer)}
                      </div>
                      <div>
                        <div className='font-medium text-[12px] text-slate-900'>
                          {order.dealer}
                        </div>
                        <div className='text-xs text-slate-500'></div>
                      </div>
                    </div>
                  </td>
                  <td className='whitespace-nowrap px-2 py-2 text-[10px]! text-slate-600 text-right'>
                    {' '}
                    {order.value}{' '}
                  </td>
                  <td className='whitespace-nowrap px-2 py-2 text-center!'>
                    <span
                      className={`rounded px-1.5 py-1 text-[10px]! font-medium ${
                        statusClasses[order.status] ||
                        'bg-blue-50 text-blue-600'
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className='whitespace-nowrap text-xs px-4 py-4 text-right text-slate-500'>
                    {' '}
                    {order.date}{' '}
                  </td>
                  <td className='whitespace-nowrap py-4 pl-2 pr-6 text-right'>
                    <button type='button' aria-label={`View history for ${order.orderNo}`} aria-haspopup='dialog'>
                      <ChevronRight className='inline-block h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-600' />
                    </button>
                  </td>
                </tr>
            ))}
          </tbody>
        </table>
      </div>
      <OrderHistory
        isOpen={Boolean(selectedOrder)}
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </section>
  )
}

export default RecentOrders
