import { balance, formatDate, money } from '../utils/ledger.utils'
import { card } from '../utils/ledger.styles'

export default function LedgerStats ({ data, bills }) {
  const cards = [
    [
      'Opening balance',
      balance(data.opening_balance),
      formatDate(data.from_date),
      'text-slate-800'
    ],
    [
      'Total debit',
      money(data.total_debit),
      data.entries.filter(e => e.debit > 0).length + ' debit vouchers',
      'text-slate-800'
    ],
    [
      'Total credit',
      money(data.total_credit),
      data.entries.filter(e => e.credit > 0).length + ' credit vouchers',
      'text-green-600'
    ],
    [
      'Closing balance',
      balance(data.closing_balance),
      'As on ' + formatDate(data.to_date),
      'text-amber-600'
    ],
    [
      'Available credit',
      money(data.credit_limit - bills.outstanding),
      'Limit ' + money(data.credit_limit),
      'text-blue-600'
    ]
  ]

  return (
    <div className='mb-2.5 grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-[9px]'>
      {cards.map(([label, value, caption, color]) => (
        <section
          key={label}
          className={
            card + ' border-l-[3px] border-l-current px-2.5 py-[5px] ' + color
          }
        >
          <small>{label}</small>
          <strong className='block text-[15px]'>{value}</strong>
          <small>{caption}</small>
        </section>
      ))}
    </div>
  )
}
