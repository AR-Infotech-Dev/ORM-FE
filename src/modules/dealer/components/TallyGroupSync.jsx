import {
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  Network,
  RefreshCw,
  Search,
  X
} from 'lucide-react'
import FlyoutPanel from '@/components/ui/FlyoutPanel'
import ActionButton from '@/components/ui/ActionButton'
import { useTallyGroups } from '../hooks/useTallyGroups'

export default function TallyGroupSync ({ onClose }) {
  const {
    groups,
    visible,
    parents,
    selected,
    setSelected,
    collapsed,
    toggleBranch,
    toggleGroup,
    search,
    setSearch,
    loading,
    saving,
    error,
    refresh,
    save,
    source
  } = useTallyGroups(onClose)
  const all = groups.length > 0 && selected.size === groups.length
  const close = () => {
    if (!saving) onClose()
  }

  return (
    <FlyoutPanel
      isOpen
      title='Sync Groups from Tally'
      panelClassName='!w-[760px] max-w-full'
      loading={loading}
      onClose={close}
      closeButton={
        <button className='flyout-close' aria-label='Close' onClick={close}>
          <X size={18} />
        </button>
      }
      footer={
        <div className='flex w-full items-center gap-3'>
          <span className='mr-auto text-sm text-slate-600'>
            {selected.size} of {groups.length} selected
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
            disabled={!selected.size || saving || loading}
          >
            {saving ? 'Syncing...' : 'Sync Selected'}
          </ActionButton>
        </div>
      }
    >
      <div className='flex h-full min-h-0 flex-col gap-4 p-4 sm:p-6'>
        <div className='flex items-center gap-3'>
          <span className='rounded-lg bg-blue-50 p-2.5 text-blue-600'>
            <Network size={21} />
          </span>
          <div className='mr-auto'>
            <h3 className='font-semibold text-slate-800'>Sundry Debtors</h3>
            <p className='text-xs text-slate-500'>
              {source && 'Tally company ' + source + ' · '}
              {groups.length} groups
            </p>
          </div>
          <ActionButton
            variant='ghostPrimary'
            disabled={saving || loading}
            onClick={refresh}
          >
            <RefreshCw size={14} /> Refresh
          </ActionButton>
        </div>
        {error && (
          <p
            role='alert'
            className='rounded-md bg-red-50 p-3 text-sm text-red-700'
          >
            {error}
          </p>
        )}
        {!!groups.length && (
          <>
            <label className='flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-500 focus-within:border-blue-400'>
              <Search size={16} />
              <input
                className='min-w-0 flex-1 bg-transparent text-slate-800 outline-none'
                type='search'
                placeholder='Search groups'
                aria-label='Search groups'
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>
            <div className='min-h-0 overflow-auto scrollbar-none rounded-lg border border-slate-200'>
              <div className='sticky top-0 z-10 flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600'>
                <input
                  type='checkbox'
                  checked={all}
                  disabled={saving}
                  aria-label='Select all groups'
                  ref={el => {
                    if (el) el.indeterminate = !all && selected.size > 0
                  }}
                  onChange={() =>
                    setSelected(
                      new Set(all ? [] : groups.map(group => group.name))
                    )
                  }
                />
                All groups
                <span className='ml-auto'>Level</span>
              </div>
              {visible.map(group => {
                const { name, path } = group
                const branch = parents.has(name)
                const open = Boolean(search.trim()) || !collapsed.has(name)
                const Arrow = open ? ChevronDown : ChevronRight
                const Icon = branch && open ? FolderOpen : Folder
                return (
                  <div
                    key={name}
                    className={
                      'flex items-center gap-3 border-b border-slate-100 px-4 py-2.5 last:border-0 hover:bg-slate-50 ' +
                      (selected.has(name) ? 'bg-blue-50/60' : '')
                    }
                  >
                    <input
                      type='checkbox'
                      aria-label={name}
                      checked={selected.has(name)}
                      disabled={saving}
                      onChange={e => toggleGroup(group, e.target.checked)}
                    />
                    <div
                      className='flex min-w-0 flex-1 items-center gap-2'
                      style={{ paddingLeft: Math.min(path.length, 6) * 18 }}
                    >
                      {branch ? (
                        <button
                          className='text-slate-500'
                          aria-expanded={open}
                          aria-label={'Toggle ' + name}
                          disabled={!!search.trim()}
                          onClick={() => toggleBranch(name)}
                        >
                          <Arrow size={16} />
                        </button>
                      ) : (
                        <span className='w-4' />
                      )}
                      <Icon size={17} className='shrink-0 text-blue-500' />
                      <span className='break-words text-sm font-medium text-slate-800'>
                        {name}
                      </span>
                    </div>
                    <span className='rounded bg-slate-100 px-2 py-1 text-xs text-slate-600'>
                      L{path.length + 1}
                    </span>
                  </div>
                )
              })}
              {!visible.length && (
                <p className='p-8 text-center text-sm text-slate-500'>
                  No matching groups
                </p>
              )}
            </div>
            <p className='text-xs text-slate-500'>
              Selecting a branch includes its subgroups. Required parent groups
              are selected automatically. Dealers are not imported.
            </p>
          </>
        )}
        {!groups.length && !error && (
          <p className='py-10 text-center text-sm text-slate-500'>
            No groups found under Sundry Debtors.
          </p>
        )}
      </div>
    </FlyoutPanel>
  )
}
