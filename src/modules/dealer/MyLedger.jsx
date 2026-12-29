import { useState } from 'react'
import ModulePageLayout from '@shared/ModulePageLayout'
import LedgerEntries from './components/LedgerEntries'
import LedgerFilters from './components/LedgerFilters'
import LedgerStats from './components/LedgerStats'
import LedgerSummary from './components/LedgerSummary'
import LedgerSyncStatus from './components/LedgerSyncStatus'
import LedgerStatement from './components/LedgerStatement'
import { useMyLedger } from './hooks/useMyLedger'
import { control, pill } from './utils/ledger.styles'
import SpinnerIllustration from '@/components/ui/SpinnerIllustration'

const page =
  'h-[calc(100dvh-64px)] overflow-auto bg-[#f5f7fa] px-[9px] pt-1.5 pb-3 text-[11px] leading-[1.4] text-[#172033] tabular-nums [&_small]:text-[10px] [&_small]:text-slate-500 [&_button]:cursor-pointer [&_.module-controls-card]:bg-transparent! [&_.module-controls-card]:p-0! [&_.module-table-panel]:bg-transparent! [&_.module-table-panel]:flex-none! [&_.module-page-heading]:w-full'

export default function MyLedger () {
  const [pdf, setPdf] = useState(false)
  const {
    data,
    error,
    refresh,
    notice,
    filters,
    rows,
    detailed,
    bills,
    period
  } = useMyLedger()

  return (
    <div className={page}>
      <ModulePageLayout
        classNames='p-0!'
        title={
          <span className='flex flex-wrap items-center justify-between gap-2'>
            My Ledger
            {data && (
              <span className={pill + ' text-blue-700'}>
                Source: Tally &middot; {data.sync_status || 'Statement'}
              </span>
            )}
          </span>
        }
        description={
          data &&
          'Account statement with ' + data.company + ' | ' + data.ledger_name
        }
        controls={
          data && (
            <>
              <LedgerSyncStatus data={data} refresh={refresh} />
              <LedgerFilters
                {...filters}
                entries={data.entries}
                onPdf={() => setPdf(true)}
              />
            </>
          )
        }
        cards={data && <LedgerStats data={data} bills={bills} />}
        table={
          data && (
            <div className='grid w-full min-w-0 grid-cols-[100%] gap-[9px] min-[1001px]:grid-cols-[minmax(0,1fr)_minmax(270px,23.5%)]'>
              <LedgerEntries data={data} rows={rows} detailed={detailed} />
              <LedgerSummary data={data} bills={bills} />
            </div>
          )
        }
      >
        {error && (
          <p role='alert'>
            {error}{' '}
            <button className={control} onClick={refresh}>
              Retry
            </button>
          </p>
        )}
        {!data && !error && (
          <div className='grid h-full w-full place-items-center'>
            <SpinnerIllustration />
          </div>
        )}
        {notice && <p role='status'>{notice}</p>}
      </ModulePageLayout>
      {pdf && <LedgerStatement period={period} onClose={() => setPdf(false)} />}
    </div>
  )
}
