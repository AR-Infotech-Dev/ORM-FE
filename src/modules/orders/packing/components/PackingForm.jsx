import { useModuleMenu } from '@shared/useModuleMenu'
﻿import { X } from 'lucide-react'
import ActionButton from '@components/ui/ActionButton'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import Spinner from '@components/ui/Spinner'
import OrderHeaderForm from '@modules/orders/booking/components/order-form/OrderHeaderForm' // path adjust kara
import { usePackingForm } from '../hooks/usePackingForm'
import { packingModuleSchema } from '../data/module.schema'
import PackingItems from './PackingItems'
import PackingSummary from './PackingSummary'

function PackingForm ({ isOpen, onClose, selectedOrder, onAfterSave }) {
  const { formLabel } = useModuleMenu()
  const {
    fetching, saving, order, formData, items, allowPartial, summary,
    handleClose, handleChange, handleQtyChange, handleSavePackedQty, handleMarkPacked
  } = usePackingForm({ isOpen, onClose, onAfterSave, selectedOrder })

  if (!isOpen) return null

  const canPack = order?.order_status === 'confirmed'

  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={handleClose}
      loading={fetching}
      title={formLabel || 'Pack Order'}
      panelClassName='!w-[1080px] max-w-full'
      closeButton={
        <button className='flyout-close' onClick={handleClose} aria-label='Close panel'>
          <X size={18} />
        </button>
      }
      footer={
        canPack ? (
          <div className='flex w-full items-center justify-end gap-2 px-4 py-1'>
            <ActionButton type='button' variant='flyoutSecondary' disabled={saving} onClick={handleSavePackedQty}>
              {saving ? <Spinner size='sm' /> : 'Save Progress'}
            </ActionButton>
            <ActionButton type='button' variant='flyoutPrimary' disabled={saving} onClick={handleMarkPacked}>
              {saving ? <Spinner size='sm' /> : 'Mark as Packed'}
            </ActionButton>
          </div>
        ) : null
      }
    >
      <div className='flyout-form-shell h-full min-h-0 overflow-hidden bg-slate-50/70'>
        <div className='ws-main-container h-full min-h-0 overflow-hidden !p-0 bg-blue-50'>
          <div className='grid h-full min-h-0 grid-cols-1 gap-1.5 overflow-hidden p-1.5 lg:grid-cols-[280px_minmax(0,1fr)]'>
            <section className='min-h-0 overflow-y-auto bg-white p-3 rounded-md shadow-xs [scrollbar-width:thin]'>
              <h2 className='mb-1.5 text-sm font-bold text-[#373B41FF]'>Order Details</h2>
              <OrderHeaderForm
                sections={packingModuleSchema.form.sections}
                values={formData}
                onChange={handleChange}
                readOnly={!canPack}
              />
            </section>

            <div className='grid min-h-0 min-w-0 grid-rows-[minmax(0,1fr)_auto] gap-1.5 overflow-hidden rounded-sm'>
              <div className='min-h-0 overflow-hidden rounded-md shadow-xs'>
                <PackingItems
                  items={items}
                  onQtyChange={handleQtyChange}
                  readOnly={!canPack}
                  allowPartial={allowPartial}
                />
              </div>
              <section className='shrink-0 bg-white rounded-md shadow-md'>
                <PackingSummary
                  orderNo={formData.order_no}
                  statusLabel={canPack ? 'Ready to pack' : 'Packed'}
                  {...summary}
                />
              </section>
            </div>
          </div>
        </div>
      </div>
    </FlyoutPanel>
  )
}

export default PackingForm