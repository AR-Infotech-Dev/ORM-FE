import { RefreshCw, X } from 'lucide-react'
import FlyoutPanel from '@/components/ui/FlyoutPanel'
import ActionButton from '@/components/ui/ActionButton'
import { useDealerImport } from '../hooks/useDealerImport'

const amount = value => value == null ? '-' : Number(value).toLocaleString('en-IN', {
  style: 'currency', currency: 'INR'
})

const colors = {
  Mapped: 'bg-green-50 text-green-700',
  Unassigned: 'bg-amber-50 text-amber-800',
  Existing: 'bg-slate-100 text-slate-600',
  Conflict: 'bg-red-50 text-red-700'
}

export default function DealerImport ({ onClose, onImported, creditOnly }) {
  const badges = creditOnly
    ? { Changed: colors.Mapped, Unchanged: colors.Existing, Conflict: colors.Conflict }
    : colors
  const {
    source,
    groups,
    group,
    setGroup,
    search,
    setSearch,
    tab,
    setTab,
    filtered,
    visible,
    eligible,
    selected,
    unassigned,
    toggle,
    save,
    loading,
    saving,
    error,
    refresh
  } = useDealerImport(onImported, creditOnly)
  const close = () => {
    if (!saving) onClose()
  }
  return (
    <FlyoutPanel
      isOpen
      title={creditOnly ? 'Sync Credit Limits from Tally' : 'Import Dealers from Tally'}
      panelClassName='!w-[1180px] max-w-full'
      loading={loading}
      onClose={close}
      closeButton={
        <button className='flyout-close' aria-label='Close' onClick={close}>
          <X size={18} />
        </button>
      }
      footer={
        <div className='flex w-full flex-wrap items-center gap-3'>
          <span className='mr-auto text-sm text-slate-600'>
            {selected.size} selected {!creditOnly && ' / ' + unassigned + ' unassigned'}
          </span>
          <ActionButton
            variant='flyoutSecondary'
            onClick={close}
            disabled={saving}
          >
            Cancel
          </ActionButton>
          <ActionButton
            variant='flyoutPrimary'
            onClick={save}
            disabled={saving || loading || !selected.size}
          >
            {saving ? 'Saving...' : creditOnly ? 'Update Selected Limits' : 'Import Selected'}
          </ActionButton>
        </div>
      }
    >
      <fieldset
        disabled={saving || loading}
        className='min-w-0 space-y-4 p-4 text-sm text-slate-700'
      >
        <div className='flex flex-wrap items-center gap-3'>
          <input
            type='search'
            aria-label='Search dealers'
            placeholder='Dealer name, code or salesman'
            className='h-9 w-80 max-w-full rounded border border-slate-200 px-3'
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            aria-label='Parent group'
            className='h-9 w-56 max-w-full rounded border border-slate-200 px-2'
            value={group}
            onChange={e => setGroup(e.target.value)}
          >
            <option value=''>All parent groups</option>
            {groups.map(name => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <button
            type='button'
            onClick={refresh}
            className='ml-auto flex items-center gap-2 text-blue-600'
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
        {error && (
          <p role='alert' className='rounded bg-red-50 p-3 text-red-700'>
            {error}
          </p>
        )}
        <div className='flex flex-wrap border-b border-slate-200'>
          {['All', ...Object.keys(badges)].map(name => (
            <button
              key={name}
              type='button'
              onClick={() => setTab(name)}
              className={`rounded-t px-3 py-2 ${
                tab === name
                  ? 'bg-blue-50 font-medium text-blue-700'
                  : 'text-slate-600'
              }`}
            >
              {name} (
              {name === 'All'
                ? filtered.length
                : filtered.filter(row => row.status === name).length}
              )
            </button>
          ))}
        </div>
        <p className='text-xs leading-5 text-slate-600'>
          {source && <strong>Tally company {source} · </strong>}
          {creditOnly
            ? 'Only selected credit limits will change. Outstanding balances and credit days stay unchanged.'
            : 'Imports go to Requests. Assign missing salesmen there or map the parent group in Users and refresh.'}
        </p>
        <div className='max-h-[55vh] overflow-auto rounded-md border border-slate-200 scrollbar-thin!'>
          <table className='w-full min-w-[920px] text-left'>
            <thead className='sticky top-0 bg-slate-100 text-xs uppercase text-slate-600'>
              <tr className='w-full!'>
                <th className='p-3 w-[25px]'>
                  <input
                    type='checkbox'
                    aria-label='Select eligible dealers'
                    disabled={!eligible.length}
                    checked={
                      !!eligible.length &&
                      eligible.every(row => selected.has(row.id))
                    }
                    onChange={e => toggle(eligible, e.target.checked)}
                  />
                </th>
                {[
                  'Dealer / Code',
                  'Parent group',
                  'Salesman',
                  'Mobile / Email',
                  'Credit days',
                  ...(creditOnly ? ['Current limit'] : []),
                  'Tally limit',
                  'Status'
                ].map(label => (
                  <th key={label} className='p-2'>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className='divide-y divide-slate-100'>
              {visible.map( ( { id, data, group, salesman, issue, status, notes, current }, index ) => (
                  <tr key={id + index} className={`${selected.has(id) ? 'bg-blue-50' : 'hover:bg-slate-50'} w-full!`} >
                    <td className='p-3 w-[25px]'>
                      <input
                        type='checkbox'
                        aria-label={data.name}
                        disabled={!!issue}
                        checked={selected.has(id)}
                        onChange={e => toggle([{ id }], e.target.checked)}
                      />
                    </td>
                    <td
                      className='max-w-60 p-2 font-medium'
                      title={[data.address, data.city, data.state, data.pincode, data.country].filter(Boolean).join(', ')}
                    >
                      {data.name || '-'}
                      <div className='text-xs font-normal text-slate-500'>
                        {data.code || '-'}
                      </div>
                    </td>
                    <td className='p-2'>{group}</td>
                    <td className='p-2'>{salesman || '-'}</td>
                    <td className='max-w-56 break-words p-2'>
                      {data.mobile || '-'}
                      <div className='text-xs text-slate-500'>{data.email}</div>
                    </td>
                    <td className='p-2'>{data.credit_days ?? '-'}</td>
                    {creditOnly && <td className='p-2 tabular-nums'>{amount(current)}</td>}
                    <td className='p-2 font-medium tabular-nums'>{amount(data.credit_limit)}</td>
                    <td className='max-w-56 p-2'>
                      <span
                        className={`inline-block rounded px-2 py-1 text-xs ${badges[status]}`}
                      >
                        {issue || status}
                      </span>
                      {!issue &&
                        notes.map(note => (
                          <div
                            key={note}
                            className='mt-1 text-xs text-slate-500'
                          >
                            {note}
                          </div>
                        ))}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
          {!visible.length && !loading && !error && (
            <p className='p-8 text-center'>No matching dealers found.</p>
          )}
        </div>
      </fieldset>
    </FlyoutPanel>
  )
}
