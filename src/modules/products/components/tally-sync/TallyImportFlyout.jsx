import { useMemo, useState } from 'react'
import { AlertCircle, Building2, Clock, RefreshCw, X } from 'lucide-react'
import { useAuth } from '@auth/components/AuthProvider'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import TallySyncSummary from './TallySyncSummary'
import TallyImportFilters from './TallyImportFilters'
import TallyImportTable, { previewRow } from './TallyImportTable'
import { useTallyImport } from '../../hooks/useTallyImport'
import SpinnerIllustration from '@/components/ui/SpinnerIllustration'

const initialFilters = { search: '', unit: '', status: 'all' }

export default function TallyImportFlyout ({
  isOpen,
  onClose,
  onImported,
  canEdit
}) {
  const { authSession } = useAuth()
  const { loading, result, error, reload, saving, save, saveCode } =
    useTallyImport(isOpen, authSession?.user?.company_id)
  const [filters, setFilters] = useState(initialFilters)
  const [productType, setProductType] = useState('')
  const [productUnit, setProductUnit] = useState('')
  const [selected, setSelected] = useState(() => new Set())
  const [assignments, setAssignments] = useState({})
  const missing = [...selected].filter(
    key => !assignments[key]?.product_type || !assignments[key]?.product_unit
  ).length

  const assign = (keys, changes) => {
    setAssignments(previous => {
      const next = { ...previous }
      for (const key of keys) next[key] = { ...previous[key], ...changes }
      return next
    })
  }

  const applyToSelected = () => {
    const changes = {}
    if (productType) changes.product_type = productType
    if (productUnit) changes.product_unit = productUnit
    assign(selected, changes)
    setProductType('')
    setProductUnit('')
  }

  const toggleItems = (keys, checked) => {
    setSelected(previous => {
      const next = new Set(previous)
      for (const key of keys) {
        if (checked) next.add(key)
        else next.delete(key)
      }
      return next
    })
  }
  const rows = useMemo(() => result?.data.map(previewRow), [result])
  const summary = useMemo(() => {
    if (!rows) return undefined
    const counts = {
      total: rows.length,
      new: 0,
      existing: 0,
      review: 0,
      conflicts: 0
    }
    for (const { status } of rows) counts[status]++
    return counts
  }, [rows])
  const units = useMemo(
    () =>
      [
        ...new Set((rows ?? []).map(({ item }) => item.unit).filter(Boolean))
      ].sort(),
    [rows]
  )
  const search = filters.search.trim().toLowerCase()
  const visibleItems = rows?.filter(
    ({ item, status }) =>
      (filters.status === 'all' || status === filters.status) &&
      (!filters.unit ||
        item.unit?.toLowerCase() === filters.unit.toLowerCase()) &&
      (!search ||
        [item.stock_item, item.item_code].some(value =>
          String(value ?? '')
            .toLowerCase()
            .includes(search)
        ))
  )
  const handleClose = () => {
    if (saving) return
    setFilters(initialFilters)
    setProductType('')
    setProductUnit('')
    setAssignments({})
    setSelected(new Set())
    onClose()
  }
  const company = result?.company
  const fetchedAt = result?.fetched_at
    ? new Date(result.fetched_at).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'medium',
        timeStyle: 'short'
      })
    : null
  const handleReload = () => {
    setAssignments({})
    setSelected(new Set())
    reload()
  }

  const handleImport = async () => {
    if (await save(selected, assignments)) {
      handleClose()
      onImported()
    }
  }

  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={handleClose}
      title='Import Products from Tally'
      panelClassName='!w-[1160px] !max-w-full'
      footer={
        result && (
          <div className='flex w-full items-center justify-between gap-3'>
            <span className='text-xs text-slate-600'>
              {missing
                ? 'Complete category and unit for ' + missing + ' selected product(s).'
                : 'Opening stock uses Tally quantity without unit conversion.'}
            </span>
            <button
              type='button'
              onClick={handleImport}
              disabled={missing > 0 || !selected.size || saving}
              className='shrink-0 rounded bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50'
            >
              {saving
                ? 'Importing...'
                : 'Import selected (' + selected.size + ')'}
            </button>
          </div>
        )
      }
      closeButton={
        <button
          type='button'
          className='flyout-close'
          onClick={handleClose}
          aria-label='Close Tally import'
        >
          <X size={18} />
        </button>
      }
    >
      <div className='flex flex-wrap items-center gap-2 px-4 pt-3 pb-1 text-xs text-slate-600'>
        {company && (
          <>
            <Building2 size={14} /> {company}
          </>
        )}
        {fetchedAt && (
          <>
            <Clock size={14} /> {fetchedAt}
          </>
        )}
        <button
          type='button'
          disabled={loading || saving}
          onClick={handleReload}
          className='ml-auto flex items-center gap-1 text-blue-700 disabled:opacity-50'
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>
      {error && (
        <div
          role='alert'
          className='mx-4 mb-3 flex items-center gap-2 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700'
        >
          <AlertCircle size={16} className='shrink-0' /> {error}
        </div>
      )}
      {loading && <SpinnerIllustration />}
      {result && (
        <fieldset disabled={saving} className='min-w-0'>
          <TallySyncSummary summary={summary} />
          <TallyImportFilters
            filters={filters}
            onChange={changes =>
              setFilters(current => ({ ...current, ...changes }))
            }
            onClear={() => setFilters(initialFilters)}
            productType={productType}
            onProductTypeChange={setProductType}
            productUnit={productUnit}
            onProductUnitChange={setProductUnit}
            units={units}
            selectedCount={selected.size}
            onApply={applyToSelected}
          />
          <TallyImportTable
            items={visibleItems}
            total={rows.length}
            selected={selected}
            onToggle={toggleItems}
            onSaveCode={
              canEdit
                ? async key => {
                    if (await saveCode(key)) onImported()
                  }
                : null
            }
            productTypes={result.product_types}
            productUnits={result.product_units}
            assignments={assignments}
            onAssign={assign}
          />
        </fieldset>
      )}
    </FlyoutPanel>
  )
}
