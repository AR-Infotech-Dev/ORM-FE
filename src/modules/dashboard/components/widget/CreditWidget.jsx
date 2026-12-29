import LedgerStatement from '@modules/dealer/components/LedgerStatement'
import { useEffect, useState } from 'react'

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0
})

const money = value => currency.format(value)

export default function CreditWidget ({ credit }) {
  const [showLedger, setShowLedger] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 50)
    return () => window.clearTimeout(timer)
  }, [])

  if (!credit) return null

  const limit = Number(credit.credit_limit)
  const available = Number(credit.available_credit)
  const outstanding = Number(credit.outstanding)
  const open = Number(credit.open_orders_amount)
  const used = Math.max(0, limit - available)
  const percent = limit > 0 ? (100 * used) / limit : 0
  const fill = ready ? Math.min(100, percent) : 0
  const over = available < 0
  const details = [
    ['Credit limit', limit, 'text-slate-900'],
    ['Outstanding', outstanding, 'text-amber-600'],
    ['Open orders', open, 'text-blue-600']
  ]

  return (
    // flex h-[170px] p-0.5 min-h-0 max-h-[320px] flex-col rounded-sm border border-slate-100 bg-white shadow-sm
    <section className='rounded-sm border border-slate-100 bg-white shadow-sm tabular-nums'>
      <div className='flex items-center justify-between gap-2 px-3 py-2'>
        <h3 className='text-sm font-semibold text-slate-900'>
          {' '}
          Credit &amp; Outstanding{' '}
        </h3>
        <span
          className={`rounded-full px-2 py-1 text-xs font-medium ${
            over ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'
          }`}
        >
          {over
            ? 'Over limit'
            : limit > 0
            ? percent.toFixed(1) + '% used'
            : 'No limit set'}
        </span>
      </div>
      <div className='px-4 mb-3'>
        <div className='relative mx-auto my-2 w-full max-w-[200px]'>
          <svg
            viewBox='0 0 240 124'
            className='block w-full'
            aria-hidden='true'
          >
            <path
              d='M14 120 A106 106 0 0 1 226 120'
              fill='none'
              stroke='#e5e7eb'
              strokeWidth='28'
            />
            <path
              d='M14 120 A106 106 0 0 1 226 120'
              fill='none'
              stroke={over ? '#ef4444' : '#f59e0b'}
              strokeWidth='28'
              pathLength='100'
              strokeDasharray='100 100'
              style={{ strokeDashoffset: 100 - fill }}
              className='transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none'
            />
            <text
              x='120'
              y='94'
              textAnchor='middle'
              fontSize={money(available).length > 11 ? 15 : 21}
              fontWeight='700'
              fill={over ? '#dc2626' : '#0f172a'}
            >
              {money(available)}
            </text>
            <text
              x='120'
              y='114'
              textAnchor='middle'
              fontSize='12'
              fill='#64748b'
            >
              Available credit
            </text>
          </svg>
          <div className='flex justify-between text-xs text-slate-500'>
            <span>{money(0)}</span>
            <span>{money(limit)}</span>
          </div>
        </div>

        <dl className='grid grid-cols-3 gap-2 text-center'>
          {details.map(([label, value, color]) => (
            <div key={label}>
              <dt className='text-xs text-slate-500'>{label}</dt>
              <dd className={`mt-1 break-words text-sm font-semibold ${color}`}>
                {money(value)}
              </dd>
            </div>
          ))}
        </dl>

        <div
          className='mt-4 flex h-2.5 overflow-hidden rounded-full bg-slate-100'
          aria-hidden='true'
        >
          <div
            className='bg-emerald-500 transition-[width] duration-1000 ease-out motion-reduce:transition-none'
            style={{ width: ready && limit > 0 ? 100 - fill + '%' : '0%' }}
          />
          <div
            className='transition-[width] duration-1000 ease-out motion-reduce:transition-none'
            style={{
              width: fill + '%',
              backgroundColor: over ? '#ef4444' : '#f59e0b'
            }}
          />
        </div>
        <div className='mt-2 flex flex-wrap justify-between gap-1 text-xs text-slate-600'>
          <span>
            {over
              ? 'Over limit ' + money(-available)
              : 'Available ' + money(available)}
          </span>
          <span>Used {money(used)}</span>
        </div>
        <button
          type='button'
          aria-haspopup='dialog'
          onClick={() => setShowLedger(true)}
          className='mt-4 w-full text-white rounded-md border border-blue-200 bg-[var(--primary)] py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100'
        >
          View Ledger
        </button>
      </div>
      {showLedger && <LedgerStatement onClose={() => setShowLedger(false)} />}
    </section>
  )
}
