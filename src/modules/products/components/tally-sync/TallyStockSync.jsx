import { useState } from 'react'
import { createPortal } from 'react-dom'
import { RefreshCw, X } from 'lucide-react'
import { toast } from 'react-toastify'
import ActionButton from '@components/ui/ActionButton'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import { syncTallyStock } from '../../data/products.service'

export default function TallyStockSync ({ onSynced }) {
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)

  async function sync (version) {
    setLoading(true)
    try {
      const result = await syncTallyStock(version)
      if (!result?.success) throw new Error(result?.message || 'Unable to sync stock.')
      if (!version) {
        setPreview(result)
        return
      }
      setPreview(null)
      toast.success(result.message)
      await onSynced()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const close = () => {
    if (!loading) setPreview(null)
  }

  return (
    <>
      <ActionButton variant='ghostPrimary' disabled={loading} onClick={() => sync()}>
        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        Sync Stock
      </ActionButton>
      {preview && createPortal(
        <FlyoutPanel
          isOpen
          title='Sync Stock from Tally'
          panelClassName='!w-[720px] !max-w-full'
          onClose={close}
          closeButton={<button className='flyout-close' onClick={close} aria-label='Close'><X size={18} /></button>}
          footer={
            <>
              <ActionButton variant='flyoutSecondary' disabled={loading} onClick={() => sync()}>
                Refresh
              </ActionButton>
              <ActionButton variant='flyoutPrimary' disabled={loading || !preview.changes.length}
                onClick={() => sync(preview.version)}>
                {loading ? 'Please wait...' : 'Update stock (' + preview.changes.length + ')'}
              </ActionButton>
            </>
          }
        >
          <section className='space-y-3 p-4 text-sm text-slate-700'>
            <p className='font-medium'>
              {preview.changes.length} changes · {preview.unchanged} unchanged · {preview.skipped.length} skipped
            </p>
            <p className='text-xs'>All matched products are included, regardless of list filters. Reserved quantities stay unchanged.</p>
            {preview.skipped.length > 0 && (
              <details className='rounded border border-amber-200 bg-amber-50 p-3 text-xs'>
                <summary className='cursor-pointer font-medium'>Review skipped items ({preview.skipped.length})</summary>
                {preview.skipped.map(({ name, reason }, index) => (
                  <p key={index} className='mt-2'>{name} — {reason}</p>
                ))}
              </details>
            )}
            {preview.changes.length ? (
              <div className='divide-y divide-slate-100 rounded border border-slate-200 text-xs tabular-nums'>
                <div className='grid grid-cols-[1fr_18%_18%_18%] bg-slate-50 p-3 text-right font-semibold'>
                  <span className='text-left'>Product</span><span>Reserved</span><span>ORM</span><span>Tally</span>
                </div>
                {preview.changes.map(row => (
                  <div key={row.product_id} className='grid grid-cols-[1fr_18%_18%_18%] p-3 text-right wrap-anywhere'>
                    <span className='text-left'>{row.name} ({row.unit})</span>
                    <span>{row.reserved}</span>
                    <span>{row.current}</span>
                    <strong className={row.target > row.current ? 'text-emerald-700' : 'text-amber-700'}>
                      {row.target}
                    </strong>
                  </div>
                ))}
              </div>
            ) : <p>No stock changes to apply.</p>}
          </section>
        </FlyoutPanel>,
        document.body
      )}
    </>
  )
}
