import { formatDate } from '../utils/ledger.utils'
import { control } from '../utils/ledger.styles'

export default function LedgerFilters ({
  entries, options, range, choose, type, setType, query, setQuery,
  detailed, setDetailed, onPdf, onExcel, share
}) {
  return (
    <div className='my-[9px] flex flex-wrap items-center gap-1.5'>
      <select
        className={control}
        aria-label='Period'
        value={range}
        onChange={e => choose(e.target.value)}
      >
        {Object.entries(options).map(([key, p]) => (
          <option key={key} value={key}>
            {key} | {formatDate(p.from_date)} – {formatDate(p.to_date)}
          </option>
        ))}
      </select>
      {Object.keys(options)
        .slice(0, 3)
        .map(k => (
          <button
            className={control}
            key={k}
            aria-pressed={range === k}
            onClick={() => choose(k)}
          >
            {k}
          </button>
        ))}
      <select
        className={control}
        aria-label='Voucher type'
        value={type}
        onChange={e => setType(e.target.value)}
      >
        <option value=''>All vouchers</option>
        {[...new Set(entries.map(e => e.voucher_type))].map(t => (
          <option key={t}>{t}</option>
        ))}
      </select>
      <input
        className={control}
        type='search'
        placeholder='Search voucher / item'
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      <div className='flex flex-wrap items-center gap-1.5 min-[1001px]:ml-auto'>
        <button
          className={control}
          aria-pressed={!detailed}
          onClick={() => setDetailed(false)}
        >
          Summary
        </button>
        <button
          className={control}
          aria-pressed={detailed}
          onClick={() => setDetailed(true)}
        >
          Detailed
        </button>
        <button
          className={control + ' border-blue-600! bg-blue-600! text-white!'}
          title='Full period statement'
          onClick={onPdf}
        >
          PDF
        </button>
        <button
          className={control}
          onClick={onExcel}
        >
          Excel
        </button>
        <button className={control} onClick={share}>
          Share
        </button>
      </div>
    </div>
  )
}
