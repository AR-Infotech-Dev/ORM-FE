import React from 'react'

function RecentOrders ({ recent_orders = [], statusClasses = {} }) {
  return (
    <section className='flex h-[320px] min-h-0 max-h-[320px] flex-col rounded-sm border border-slate-100 bg-white shadow-sm'>
      <div className='flex items-center justify-between px-3 py-2.5'>
        <h3 className='text-sm font-semibold text-slate-800'>Recent Orders</h3>
        <button className='text-xs font-medium text-blue-600'>View All</button>
      </div>

      <div className='w-full min-h-0 flex-1 overflow-y-auto overflow-x-auto scrollbar-none'>
        <table className='recent-orders-table w-full min-w-full table-fixed text-left'>
          <colgroup>
            <col className='w-[18%]' />
            <col className='w-[27%]' />
            <col className='w-[16%]' />
            <col className='w-[19%]' />
            <col className='w-[20%]' />
          </colgroup>
          <thead className='sticky top-0 z-10 bg-slate-50'>
            <tr className='border-y border-slate-100 bg-slate-50/50 w-full!'>
              <th className='w-[18%] whitespace-nowrap px-3 py-2 text-[8px]! font-medium text-slate-400'> Order No. </th>
              <th className='w-[27%] px-2 py-2 text-[8px]! font-medium text-slate-400'> Dealer Name </th>
              <th className='w-[16%] whitespace-nowrap px-2 py-2 text-[8px]! font-medium text-slate-400'> Value </th>
              <th className='w-[19%] whitespace-nowrap px-2 py-2 text-[8px]! font-medium text-slate-400'> Status </th>
              <th className='w-[20%] whitespace-nowrap px-3 py-2 text-[8px]! font-medium text-slate-400'> Date </th>
            </tr>
          </thead>

          <tbody>
            {recent_orders.map(order => (
              <tr key={order.orderNo} className='border-b border-slate-50 last:border-0 w-full!' >
                <td className='whitespace-nowrap px-3 py-2 text-[8px]! font-medium text-blue-600'> {order.orderNo} </td>
                <td className='truncate px-2 py-2 text-[8px]! text-slate-600'> {order.dealer} </td>
                <td className='whitespace-nowrap px-2 py-2 text-[8px]! text-slate-600'> {order.value} </td>
                <td className='whitespace-nowrap px-2 py-2'>
                  <span className={`rounded px-1.5 py-1 text-[8px]! font-medium ${ statusClasses[order.status] }`} >
                    {order.status}
                  </span>
                </td>
                <td className='whitespace-nowrap px-3 py-2 text-[8px]! text-slate-400'> {order.date} </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default RecentOrders
