import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import { getInvoicePdf } from '../data/invoice.service'

function InvoicePdfPreview ({ invoice, onClose }) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const invoiceId = invoice.invoice_id

  useEffect(() => {
    let active = true
    let pdfUrl

    const load = async () => {
      try {
        const res = await getInvoicePdf(invoiceId)
        if (!active) return
        if (!res.success || res.data?.type !== 'application/pdf') {
          throw new Error(res.message || 'Unable to load invoice PDF')
        }
        pdfUrl = URL.createObjectURL(res.data)
        console.log(pdfUrl)
        setUrl(pdfUrl)
      } catch (err) {
        if (active) setError(err.message || 'Unable to load invoice PDF')
      }
    }

    load()
    return () => {
      active = false
      if (pdfUrl) URL.revokeObjectURL(pdfUrl)
    }
  }, [invoiceId])

  return (
    <FlyoutPanel
      isOpen
      title='Invoice Preview'
      subtitle={invoice.invoice_no}
      panelClassName='!w-[900px] max-w-full'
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
            download={(invoice.invoice_no || 'invoice-' + invoiceId) + '.pdf'}
            className='inline-flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white'
          >
            <Download size={14} /> Download PDF
          </a>
        )
      }
    >
      {error && (
        <p role='alert' className='p-4 text-sm text-red-600'>
          {' '}
          {error}{' '}
        </p>
      )}
      {url && (
        <iframe
          title='Invoice PDF'
          src={url + '#view=FitH&navpanes=0'}
          className='block h-full w-full border-0'
        />
      )}
    </FlyoutPanel>
  )
}

export default InvoicePdfPreview
