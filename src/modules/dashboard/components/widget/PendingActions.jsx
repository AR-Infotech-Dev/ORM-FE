import { useState } from 'react'
import { Phone, IndianRupee } from 'lucide-react'
import OrderHistory from '@modules/orders/booking/components/OrderHistory'
import { panel, heading, link, empty, money, pendingTotal, shortDate } from '../../utils/salesman.utils'

export default function PendingActions ({ data, tab, setTab }) {
  const [all, setAll] = useState(false)
  const [order, setOrder] = useState(null)
  const tabs = { 'Follow-ups': data.inactive, Collections: data.collections, Orders: data.pending_orders }
  const rows = tabs[tab]
  return (
    <section className={panel + ' flex-1'}>
      <header className={heading}>Pending Actions
        {rows.length > 4 && <button className={link} onClick={() => setAll(!all)}>{all ? 'Show less' : 'View All'}</button>}
      </header>
      <div className='flex flex-wrap gap-1 px-3 py-2'>
        {Object.entries(tabs).map(([name, list]) => (
          <button key={name} aria-pressed={tab === name} onClick={() => { setTab(name); setAll(false) }}
            className='rounded border border-slate-100 px-2 py-1 text-[10px]! aria-pressed:bg-blue-600 aria-pressed:text-white'>
            {name} ({list.length})
          </button>
        ))}
      </div>
      {!rows.length && <p className={empty}>No pending {tab.toLowerCase()}</p>}
      <div className='flex-1 px-3'>
        {rows.slice(0, all ? rows.length : 4).map(item => item.order_id ? (
          <button key={item.order_id} onClick={() => setOrder(item)} className='flex w-full items-center justify-between border-b border-slate-100 py-2 text-left hover:bg-slate-50'>
            <span>{item.dealer_name}<br/><small>{item.order_no} · {shortDate(item.order_date)}</small></span>
            <span>{money(item.total_amount)}<br/><small className='capitalize text-orange-700'>{item.order_status}</small></span>
          </button>
        ) : (
          <div key={item.dealer_id} className='flex items-center gap-2 border-b border-slate-100 py-2'>
            <span className='rounded bg-rose-50 p-2 text-rose-600'>{tab === 'Collections' ? <IndianRupee size={13}/> : <Phone size={13}/>}</span>
            <div className='min-w-0 flex-1'>
              <div className='truncate font-medium'>{item.name}</div>
              <span className='text-slate-500'>{tab === 'Collections' ? money(item.amount) + ' outstanding' : item.idle_days + ' days without an order'}</span>
            </div>
            {item.mobile && <a href={'tel:' + String(item.mobile).replace(/[^+0-9]/g, '')} className={link}>Call</a>}
          </div>
        ))}
      </div>
      {tab === 'Collections' && <div className='flex justify-between border-t border-slate-100 px-3 py-3'>Total pending <b className='text-sm text-red-600'>{money(pendingTotal(rows))}</b></div>}
      <OrderHistory order={order} isOpen={Boolean(order)} onClose={() => setOrder(null)} />
    </section>
  )
}
