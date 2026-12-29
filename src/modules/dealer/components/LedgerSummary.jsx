import { formatDate, money } from '../utils/ledger.utils'
import { card, pill, row } from '../utils/ledger.styles'

const bar = 'my-2.5 flex h-2.5 overflow-hidden rounded-full bg-[#eef2f7]'

export default function LedgerSummary ({ data, bills }) {
  const { outstanding, total, matched, overdue, groups, ages } = bills
  const limit = data.credit_limit
  const used = limit > 0 ? Math.round((outstanding / limit) * 100) : null
  const colors = [
    'text-green-500',
    'text-amber-500',
    'text-orange-500',
    'text-red-500'
  ]
  return (
    <aside className='grid gap-[9px] max-[1001px]:grid-cols-[repeat(auto-fit,minmax(250px,1fr))] [&_header]:mb-[7px] [&_header:last-child]:mb-0'>
      <section className={card + ' px-3 py-2.5'}>
        <header className={row}>
          <strong>Upcoming Dues</strong>
          {matched && (
            <span
              className={
                pill + (overdue ? ' text-rose-700' : ' text-emerald-700')
              }
            >
              Overdue {money(overdue)}
            </span>
          )}
        </header>
        <small>Bill-wise · As of {formatDate(data.to_date)}</small>
        {!matched && (
          <p>Incomplete allocations. Showing matched references only.</p>
        )}
        {!groups.length && <p>No open bills in these entries.</p>}
        {groups.map((g, i) => (
          <div className={row + ' py-1.5'} key={g.due}>
            <span
              className={
                'border-l-[3px] pl-2.5 ' +
                (!g.due
                  ? 'border-slate-400'
                  : g.due < data.to_date
                  ? 'border-red-500'
                  : i % 2
                  ? 'border-blue-500'
                  : 'border-emerald-500')
              }
            >
              <b>{formatDate(g.due)}</b>
              <br />
              <small>
                {g.count} {g.count === 1 ? 'bill' : 'bills'}
              </small>
            </span>
            <b>{money(g.sum)}</b>
          </div>
        ))}
        <header
          className={
            row +
            ' mt-1.5 border-t border-[#eee] pt-2 [&_strong]:text-amber-600'
          }
        >
          Total outstanding <strong>{money(outstanding)}</strong>
        </header>
      </section>
      <section className={card + ' px-3 py-2.5'}>
        <header className={row}>
          <strong>Credit Utilisation</strong>
          <small>Credit days: {data.credit_days ?? '—'}</small>
        </header>
        <p>
          <strong className='text-[21px] text-amber-600'>
            {used === null ? '—' : used + '%'}
          </strong>{' '}
          of credit limit used
        </p>
        <svg className={bar + ' w-full'} aria-hidden='true'>
          <rect
            className='fill-amber-500'
            width={Math.min(used || 0, 100) + '%'}
            height='100%'
          />
        </svg>
        <header className={row}>
          {[
            ['Limit', limit],
            ['Outstanding', outstanding],
            ['Available', limit - outstanding]
          ].map(([k, v]) => (
            <span key={k}>
              <small>{k}</small>
              <br />
              <b>{money(v)}</b>
            </span>
          ))}
        </header>
        <small>
          Dealer limit less statement outstanding · Excludes open orders
        </small>
      </section>
      <section className={card + ' px-3 py-2.5'}>
        <header className={row}>
          <strong>Ageing</strong>
          <small>As on {formatDate(data.to_date)}</small>
        </header>
        <svg className={bar + ' w-full'} aria-hidden='true'>
          {total > 0 &&
            ages.map((v, i) => (
              <rect
                key={i}
                className={colors[i] + ' fill-current'}
                height='100%'
                x={
                  (ages.slice(0, i).reduce((a, b) => a + b, 0) / total) * 100 +
                  '%'
                }
                width={(v / total) * 100 + '%'}
              />
            ))}
        </svg>
        <header className={row}>
          {ages.map((v, i) => (
            <span key={i}>
              <small>
                <b className={colors[i]}>■ </b>
                {['0–30', '31–60', '61–90', '90+'][i]}
              </small>
              <br />
              <b>{money(v)}</b>
            </span>
          ))}
        </header>
        {!matched && <small>Only identified open bills included</small>}
      </section>
    </aside>
  )
}
