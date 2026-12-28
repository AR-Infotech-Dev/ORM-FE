import { useMemo, useState } from 'react'
import { Check, LoaderCircle, X } from 'lucide-react'
import { toast } from 'react-toastify'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import ActionButton from '@components/ui/ActionButton'
import { syncTallyInvoices } from '../data/invoice.service'
import NoData from '@/components/grid/NoData'

const today = new Date().toISOString().slice(0, 10)

function TallyInvoiceSyncFlyout ({ isOpen, onClose, onImported }) {
  const [fromDate, setFromDate] = useState(today)
  const [toDate, setToDate] = useState(today)
  const [rows, setRows] = useState([])
  const [selected, setSelected] = useState(new Set())
  const [loading, setLoading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [searched, setSearched] = useState(false)
  const [view, setView] = useState('all')
  const [error, setError] = useState('')

  const selectableRows = useMemo(
    () => rows.filter(row => row.status === 'New'),
    [rows]
  )
  const visibleRows = useMemo(
    () =>
      view === 'all'
        ? rows
        : rows.filter(row => row.status.toLowerCase() === view),
    [rows, view]
  )
  const counts = useMemo(
    () =>
      rows.reduce(
        (result, row) => {
          const key = row.status.toLowerCase()
          result[key] = (result[key] || 0) + 1
          return result
        },
        { new: 0, existing: 0, review: 0 }
      ),
    [rows]
  )
  const allSelected =
    selectableRows.length > 0 &&
    selectableRows.every(row => selected.has(row.key))

  const reset = () => {
    setRows([])
    setSelected(new Set())
    setSearched(false)
    setView('all')
    setError('')
  }

  const close = () => {
    reset()
    onClose()
  }

  const preview = async () => {
    if (!fromDate || !toDate || fromDate > toDate) {
      setError('Select a valid date range.')
      return
    }
    setLoading(true)
    setError('')
    setSelected(new Set())
    try {
      const response = await syncTallyInvoices({
        from_date: fromDate,
        to_date: toDate
      })
      if (!response.success)
        throw new Error(response.message || 'Unable to fetch Tally invoices.')
      setRows(Array.isArray(response.data) ? response.data : [])
      setSearched(true)
    } catch (requestError) {
      setError(requestError.message || 'Unable to fetch Tally invoices.')
    } finally {
      setLoading(false)
    }
  }

  const importSelected = async () => {
    const keys = [...selected]
    if (!keys.length) return
    setImporting(true)
    setError('')
    try {
      const response = await syncTallyInvoices({
        from_date: fromDate,
        to_date: toDate,
        selected: keys
      })
      if (!response.success)
        throw new Error(response.message || 'Unable to import invoices.')
      toast.success(
        `${response.imported || keys.length} invoice(s) imported from Tally.`
      )
      close()
      onImported?.()
    } catch (requestError) {
      setError(requestError.message || 'Unable to import invoices.')
    } finally {
      setImporting(false)
    }
  }

  const toggle = key => {
    const next = new Set(selected)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    setSelected(next)
  }

  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={close}
      title='Sync Invoices from Tally'
      subtitle='Preview Tally invoices and import matched ORM orders.'
      panelClassName='!w-[720px] max-w-full'
      closeButton={
        <button className='flyout-close' onClick={close} aria-label='Close'>
          <X size={18} />
        </button>
      }
      loading={loading || importing}
      footer={
        <div className='flex w-full items-center justify-end gap-2'>
          <ActionButton
            variant='secondary'
            onClick={close}
            disabled={loading || importing}
          >
            Cancel
          </ActionButton>
          <ActionButton
            variant='flyoutPrimary'
            onClick={importSelected}
            disabled={loading || importing || !selected.size}
          >
            {importing && <LoaderCircle size={15} className='animate-spin' />}
            Import Selected{selected.size ? ` (${selected.size})` : ''}
          </ActionButton>
        </div>
      }
    >
      <div className='flyout-form-shell'>
        <div className='ws-main-container space-y-4'>
          <div className='rounded-xl bg-white px-4 py-2 mb-0.5'>
            <div className='grid grid-cols-1 gap-3 items-center sm:grid-cols-[1fr_1fr_auto] sm:items-end'>
              <label className='text-xs font-medium text-slate-600'>
                From date
                <input
                  type='date'
                  value={fromDate}
                  onChange={event => setFromDate(event.target.value)}
                  className='mt-1 h-9 w-full rounded-md border border-slate-200 px-2 text-sm'
                />
              </label>
              <label className='text-xs font-medium text-slate-600'>
                To date
                <input
                  type='date'
                  value={toDate}
                  onChange={event => setToDate(event.target.value)}
                  className='mt-1 h-9 w-full rounded-md border border-slate-200 px-2 text-sm'
                />
              </label>
              <ActionButton
                variant='primary'
                onClick={preview}
                disabled={loading || importing}
              >
                {loading && <LoaderCircle size={15} className='animate-spin' />}
                Preview
              </ActionButton>
            </div>
          </div>

          {error && (
            <div className='rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700'>
              {error}
            </div>
          )}

          {searched && (
            <div className='rounded-xl bg-white px-4 py-2'>
              <div className='mb-3 flex items-center justify-between gap-2'>
                <div>
                  <h3 className='text-sm font-semibold text-slate-800'>
                    Tally invoices
                  </h3>
                  <p className='text-xs text-slate-500'>
                    {rows.length} invoice(s) found
                  </p>
                </div>
                {selectableRows.length > 0 && (
                  <button
                    type='button'
                    className='text-xs font-medium text-blue-600'
                    onClick={() =>
                      setSelected(
                        allSelected
                          ? new Set()
                          : new Set(selectableRows.map(row => row.key))
                      )
                    }
                  >
                    {allSelected ? 'Clear all' : 'Select all'}
                  </button>
                )}
              </div>
              {rows.length > 0 && (
                <div className='mb-3 flex flex-wrap gap-2 border-b border-slate-100 pb-3'>
                  {[
                    ['all', 'All', rows.length],
                    ['new', 'New', counts.new],
                    ['review', 'Review Required', counts.review],
                    ['existing', 'Existing', counts.existing]
                  ].map(([key, label, count]) => (
                    <button
                      key={key}
                      type='button'
                      onClick={() => setView(key)}
                      className={`rounded-full px-3 py-1 text-xs ${
                        view === key
                          ? 'bg-slate-800 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {label} ({count})
                    </button>
                  ))}
                </div>
              )}
              {rows.length === 0 ? (
                <div className='rounded-lg border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500'>
                  <NoData
                    label={<h3>No invoices</h3>}
                    msg={<p>No invoices found for this date range.</p>}
                  />
                </div>
              ) : visibleRows.length === 0 ? (
                <div className='rounded-lg border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500'>
                  <NoData
                    label={<h3>No invoices</h3>}
                    msg={<p>No invoices in this category.</p>}
                  />
                </div>
              ) : (
                <div className='space-y-2'>
                  {visibleRows.map(row => {
                    const canImport = row.status === 'New'
                    return (
                      <label
                        key={row.key}
                        className={`flex items-start gap-3 rounded-lg border p-3 ${
                          canImport
                            ? 'cursor-pointer border-slate-200'
                            : 'border-slate-100 bg-slate-50'
                        }`}
                      >
                        <input
                          type='checkbox'
                          className='mt-1'
                          checked={selected.has(row.key)}
                          disabled={!canImport || importing}
                          onChange={() => toggle(row.key)}
                        />
                        <span className='min-w-0 flex-1'>
                          <span className='flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-slate-800'>
                            <span>{row.invoice_no || 'Unnamed invoice'}</span>
                            <span
                              className={
                                row.status === 'New'
                                  ? 'text-blue-600'
                                  : row.status === 'Existing'
                                  ? 'text-emerald-600'
                                  : 'text-amber-600'
                              }
                            >
                              {row.status}
                            </span>
                          </span>
                          <span className='mt-1 grid grid-cols-1 gap-x-4 gap-y-1 text-xs text-slate-500 sm:grid-cols-3'>
                            <span>Order: {row.reference || '-'}</span>
                            <span>Amount: {row.amount ?? '-'}</span>
                            <span
                              className={
                                row.status === 'Review'
                                  ? 'font-medium text-amber-700'
                                  : ''
                              }
                            >
                              {row.reason || 'Ready to import'}
                            </span>
                          </span>
                        </span>
                        {row.status === 'New' && (
                          <Check size={16} className='mt-1 text-blue-500' />
                        )}
                      </label>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </FlyoutPanel>
  )
}

export default TallyInvoiceSyncFlyout
