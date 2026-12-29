import { useEffect, useMemo, useState } from 'react'
import { getDealerLedger, getDealerLedgerPdf } from '../data/dealer.service'
import { analyseBills, periods, todayIST } from '../utils/ledger.utils'

async function excel (rows) {
  const x = await import('xlsx')
  const book = x.utils.book_new()
  const list = rows.map(e => [
    e.date,
    e.particulars?.join(', '),
    e.voucher_type,
    e.voucher_no,
    e.debit,
    e.credit,
    e.balance?.amount,
    e.balance?.type
  ])
  const sheet = x.utils.aoa_to_sheet([
    [
      'Date',
      'Particulars',
      'Type',
      'Voucher',
      'Debit',
      'Credit',
      'Balance',
      'Dr/Cr'
    ],
    ...list
  ])
  sheet['!cols'] = [14, 28, 16, 32, 15, 15, 15, 10].map(wch => ({ wch }))
  x.utils.book_append_sheet(book, sheet, 'Ledger')
  x.writeFile(book, 'my-ledger.xlsx')
}

export function useMyLedger () {
  const options = useMemo(() => periods(todayIST()), [])
  const [range, setRange] = useState('This FY')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const [detailed, setDetailed] = useState(true)
  const [notice, setNotice] = useState('')
  const period = options[range]

  useEffect(() => {
    let active = true
    setError('')
    setNotice('')
    setData(null)
    getDealerLedger(period)
      .then(res => {
        if (!res.success || !res.data?.entries)
          throw new Error(res.message || 'Statement unavailable')
        if (active) setData(res.data)
      })
      .catch(err => {
        if (active) setError(err.message || 'Unable to load ledger')
      })
    return () => {
      active = false
    }
  }, [period, retry])

  const bills = useMemo(() => data && analyseBills(data), [data])

  function choose (name) {
    setRange(name)
    setType('')
    setQuery('')
  }

  async function share () {
    try {
      setNotice('Preparing PDF…')
      const result = await getDealerLedgerPdf(period)
      if (!result.success || result.data?.type !== 'application/pdf')
        throw new Error('PDF unavailable')
      const files = [
        new File([result.data], 'my-ledger.pdf', { type: 'application/pdf' })
      ]
      if (!navigator.canShare?.({ files }))
        return setNotice(
          'File sharing unavailable. Use PDF to download the statement.'
        )
      setNotice('')
      await navigator.share({ files, title: 'My Ledger' })
    } catch (err) {
      setNotice(
        err.name === 'AbortError'
          ? ''
          : 'Unable to share. Use PDF to download the statement.'
      )
    }
  }

  const rows = (data?.entries || []).filter(
    e =>
      (!type || e.voucher_type === type) &&
      [
        e.voucher_no,
        e.voucher_type,
        e.narration,
        ...(e.particulars || []),
        ...(e.inventory_entries || []).map(item => item.stock_item)
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  )

  return {
    data, period, bills, rows, detailed, error, notice,
    refresh: () => setRetry(value => value + 1),
    filters: {
      options, range, choose, type, setType, query, setQuery, detailed, setDetailed,
      share, onExcel: () => excel(rows).catch(() => setNotice('Excel export failed'))
    }
  }
}
