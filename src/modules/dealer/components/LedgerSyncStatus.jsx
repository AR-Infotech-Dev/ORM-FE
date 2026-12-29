import { RefreshCw } from 'lucide-react'
import { row, control } from '../utils/ledger.styles'

export default function LedgerSyncStatus ({ data, refresh }) {
  const syncing = data.sync_status === 'syncing'
  return (
    <header
      className={
        row +
        ' my-1.5 rounded-[7px] px-2.5 py-1 ' +
        (data.is_stale || syncing
          ? 'bg-[#fff3c4] text-[#924d10]'
          : 'bg-[#eaf2ff] text-[#255288]')
      }
    >
      <div>
        {data.is_stale && (
          <b>Cached data · Latest Tally changes may not be included.　</b>
        )}
        {data.last_synced_at &&
          'Last synced ' +
            new Date(data.last_synced_at).toLocaleString('en-IN', {
              timeZone: 'Asia/Kolkata',
              dateStyle: 'medium',
              timeStyle: 'short'
            }) +
            ' IST'}
        {syncing && '　|　Sync in progress'}
      </div>
      <button className={control} onClick={refresh}>
        <RefreshCw size={12} /> Refresh
      </button>
    </header>
  )
}
