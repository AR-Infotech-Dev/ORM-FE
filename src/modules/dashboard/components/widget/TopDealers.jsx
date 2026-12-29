import { useState } from 'react'
import { panel, heading, link, empty, money } from '../../utils/salesman.utils'

export default function TopDealers ({ dealers }) {
  const [all, setAll] = useState(false)
  return (
    <section className={panel}>
      <header className={heading}>
        <span>Top Dealers <small className='font-normal text-slate-500'>(This Month)</small></span>
        {dealers.length > 5 && <button className={link} onClick={() => setAll(!all)}>{all ? 'Show less' : 'View All'}</button>}
      </header>
      {!dealers.length && <p className={empty}>No invoiced sales this month</p>}
      <ol className='px-3 py-1'>
        {dealers.slice(0, all ? dealers.length : 5).map((d, i) => (
          <li key={d.dealer_id} className='flex items-center gap-3 py-1.5'>
            <span className='text-slate-400'>{i + 1}</span>
            <span className='flex-1 truncate' title={d.name}>{d.name}</span>
            <b>{money(d.amount)}</b>
          </li>
        ))}
      </ol>
    </section>
  )
}
