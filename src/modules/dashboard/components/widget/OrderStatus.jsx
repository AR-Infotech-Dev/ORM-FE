const colors = {
  draft: '#94a3b8',
  waiting: '#f59e0b',
  confirmed: '#3b82f6',
  packed: '#06b6d4',
  invoiced: '#6366f1',
  dispatched: '#8b5cf6',
  delivered: '#22c55e',
  rejected: '#ef4444',
  cancelled: '#64748b'
}

const label = status =>
  status.replaceAll('_', ' ').replace(/^./, c => c.toUpperCase())

function LatestOrder ({ order }) {
  const status = order.order_status
  const stages = ['booked', 'confirmed', 'invoiced'] //,'dispatched', 'delivered'
  if (status === 'packed' || status === 'invoiced') stages.splice(2, 0, status)
  if (status === 'waiting') stages.splice(1, 0, status)
  const current = stages.indexOf(status)
  const date = new Date(
    String(order.expected_delivery_date).slice(0, 10) + 'T00:00:00'
  )

  return (
    <div className='mt-4 border-t border-slate-100 pt-3'>
      <div className='flex flex-wrap justify-between gap-1 text-xs'>
        <span className='font-semibold text-slate-800'>Track latest order</span>
        <span className='text-slate-500'>{order.order_no}</span>
      </div>
      {current < 0 ? (
        <p className='mt-3 text-xs font-medium text-slate-600'>
          {label(status)}
        </p>
      ) : (
        <>
          <div className='relative mx-6 mt-5 mb-7 h-3'>
            <div className='absolute top-1/2 h-0.5 w-full -translate-y-1/2 bg-slate-200'>
              <div
                className='h-full bg-green-500 transition-all duration-700 motion-reduce:transition-none'
                style={{ width: (current * 100) / (stages.length - 1) + '%' }}
              />
            </div>
            {stages.map((stage, index) => (
              <div
                key={stage}
                aria-current={current === index ? 'step' : undefined}
                className='absolute flex -translate-x-1/2 flex-col items-center gap-2'
                style={{ left: (index * 100) / (stages.length - 1) + '%' }}
              >
                <span
                  className={`size-3 rounded-full ${
                    index <= current ? 'bg-green-500' : 'bg-slate-200'
                  } ${index === current ? 'ring-4 ring-green-100' : ''}`}
                />
                <span
                  className={`text-[10px] ${
                    index <= current
                      ? 'font-medium text-slate-800'
                      : 'text-slate-400'
                  }`}
                >
                  {label(stage)}
                </span>
              </div>
            ))}
          </div>
          {status !== 'delivered' && !isNaN(date.getTime()) && (
            <p className='pt-1 text-center text-xs text-slate-500'>
              Expected delivery:{' '}
              {date.toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })}
            </p>
          )}
        </>
      )}
    </div>
  )
}

export default function OrderStatus ({ counts = [], latest }) {
  const values = Object.fromEntries(
    counts.map(row => [row.order_status, Number(row.quantity)])
  )
  const keys = [...new Set([...Object.keys(colors), ...Object.keys(values)])]
  const statuses = keys.filter(key => values[key] > 0)
  const total = statuses.reduce((sum, key) => sum + values[key], 0)
  let offset = 0
  const segments = statuses.map(key => {
    const start = offset
    offset += (values[key] * 100) / total
    return `${colors[key] || '#475569'} ${start}% ${offset}%`
  })

  return (
    <section className='rounded-sm border border-slate-100 bg-white shadow-sm'>
      <div className='flex items-center justify-between gap-2 px-3 py-2'>
        <h3 className='text-sm font-semibold text-slate-900'>Order Status</h3>
        <span className='text-xs text-slate-500'>Last 30 days</span>
      </div>
      <div className='px-4 py-3'>
        <div className='mt-1 flex items-center gap-5'>
          <div
            className='grid aspect-square w-1/4 max-w-28 shrink-0 place-items-center rounded-full bg-slate-100'
            style={{
              backgroundImage: total
                ? `conic-gradient(${segments.join(',')})`
                : 'none'
            }}
          >
            <div className='flex aspect-square w-[70%] flex-col items-center justify-center rounded-full bg-white'>
              <strong className='text-sm leading-tight text-slate-900'>
                {total}
              </strong>
              <span className='text-[8px] text-slate-500'>orders</span>
            </div>
          </div>
          <dl className='flex-1 space-y-2 text-xs'>
            {statuses.map(key => (
              <div key={key} className='flex items-center justify-between'>
                <dt className='flex items-center gap-2 text-slate-700'>
                  <span
                    className='size-2.5 rounded-xs'
                    style={{ backgroundColor: colors[key] || '#475569' }}
                  />
                  {label(key)}
                </dt>
                <dd className='font-semibold text-slate-900'>{values[key]}</dd>
              </div>
            ))}
            {!total && (
              <div>
                <dt className='text-slate-500'>
                  No orders in the last 30 days
                </dt>
                <dd />
              </div>
            )}
          </dl>
        </div>
        {latest && <LatestOrder order={latest} />}
      </div>
    </section>
  )
}
