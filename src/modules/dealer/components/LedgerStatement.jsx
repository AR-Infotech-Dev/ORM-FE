import PdfViewer, { PdfErrorState } from '@components/ui/PdfViewer'
import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import { getDealerLedgerPdf } from '../data/dealer.service'

function LedgerStatement ({ onClose, period }) {
  const [preview, setPreview] = useState(null)
  const url = preview?.url
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    let pdfUrl

    const load = async () => {
      try {
        const res = await getDealerLedgerPdf(period)
        if (!active) return
        if (!res.success || res.data?.type !== 'application/pdf') {
          const message = {
            403: 'Dealer ledger unavailable',
            503: 'Tally sync is disabled',
            504: 'Tally request timed out'
          }[res.status]
          throw new Error(message || 'Unable to load ledger PDF from Tally')
        }
        pdfUrl = URL.createObjectURL(res.data)
        setPreview({ url: pdfUrl, blob: res.data })
      } catch (err) {
        if (active) setError(err.message || 'Unable to load ledger PDF')
      }
    }

    load()
    return () => {
      active = false
      if (pdfUrl) URL.revokeObjectURL(pdfUrl)
    }
  }, [attempt, period])

  return (
    <FlyoutPanel
      isOpen
      onClose={onClose}
      title='Ledger Statement'
      subtitle={
        period
          ? period.from_date + ' to ' + period.to_date
          : 'Current financial year to date'
      }
      panelClassName='!w-[680px] max-w-full'
      loading={!url && !error}
      closeButton={
        <button
          type='button'
          className='flyout-close'
          aria-label='Close preview'
          onClick={onClose}
        >
          <X size={18} />
        </button>
      }
      footer={
        url && (
          <a
            href={url}
            download='ledger-statement.pdf'
            className='inline-flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white'
          >
            <Download size={14} /> Download PDF
          </a>
        )
      }
    >
      {error && (
        <PdfErrorState message={error}>
          <button
            type='button'
            className='text-sm font-medium text-blue-600'
            onClick={() => {
              setError('')
              setAttempt(value => value + 1)
            }}
          >
            Retry
          </button>
        </PdfErrorState>
      )}
      {url && (
        <PdfViewer blob={preview.blob} url={url} title='Ledger statement PDF' />
      )}
    </FlyoutPanel>
  )
}

export default LedgerStatement
