import { useModuleMenu } from '@shared/useModuleMenu'
﻿import { useState } from 'react'
import { toast } from 'react-toastify'
import { X } from 'lucide-react'
import { useConfirmationOrderForm } from '../hooks/useConfirmationOrderForm'
import {
  confirmOrder,
  holdOrder,
  rejectOrder,
  sendBackOrder
} from '../data/confirmation.service'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import OrderReviewHeader from './OrderReviewHeader'
import { Alert } from '@/utils/swalAlerts'

function OrderForm ({ isOpen, onClose, selectedOrder, onAfterSave }) {
  const { formLabel } = useModuleMenu()
  const [remarks, setRemarks] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const { fetchingOrder, formData, initialOrderItems, handleClose } =
    useConfirmationOrderForm({ isOpen, onClose, selectedOrder })
  const closePanel = () => {
    setRemarks('')
    handleClose()
  }
  const runAction = async action => {
    const orderId = formData?.order_id || selectedOrder?.order_id
    if (!orderId) {
      toast.error('Order id not found')
      return
    }
    if (['hold', 'reject', 'send-back'].includes(action) && !remarks.trim()) {
      toast.error('Reason is required for Hold, Reject or Send Back')
      return
    }
    if (action === 'confirm' && formData.credit?.exceeds_credit && !remarks.trim()) {
      toast.error('Add an approval note for an order over the credit limit.')
      return
    }
    if (action === 'confirm') {
      const allowed = await Alert({
        title: 'Confirm Order',
        subtitle: `Confirm order ${formData?.order_no || ''}?`,
        icon: 'warning',
        confirmButtonText: `Confirm`
      })
      if (!allowed) return
    }
    if (action === 'send-back') {
      const allowed = await Alert({
        title: 'Send Back',
        subtitle: `Send back order ${formData?.order_no || ''}?`,
        icon: 'warning'
      })
      if (!allowed) return
    }
    try {
      setActionLoading(true)
      const actionMap = {
        confirm: confirmOrder,
        hold: holdOrder,
        reject: rejectOrder,
        'send-back': sendBackOrder
      }
      const res = await actionMap[action]({ orderId, remarks })
      if (!res?.success) {
        toast.error(res?.message || 'Action failed')
        return
      }

      if (res.tally_pending) toast.warning(res.message)
      else toast.success(res?.message || 'Order updated successfully')
      setRemarks('')
      onAfterSave?.()
      handleClose()
    } catch (error) {
      toast.error(error.message || 'Action failed')
    } finally {
      setActionLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <FlyoutPanel
      isOpen={isOpen}
      loading={fetchingOrder}
      onClose={closePanel}
      title={formLabel || 'Order Approval'}
      subtitle='Review the order, then approve, send back or reject.'
      panelClassName='!w-[1100px] max-w-full'
      closeButton={
        <button
          className='flyout-close'
          onClick={closePanel}
          aria-label='Close panel'
        >
          <X size={18} />
        </button>
      }
    >
      <div className='h-full min-h-0 overflow-hidden bg-white'>
        <div className='h-full min-h-0 overflow-y-auto px-0 [scrollbar-width:thin]'>
          <OrderReviewHeader
            order={formData}
            items={initialOrderItems}
            remarks={remarks}
            actionLoading={actionLoading}
            onRemarksChange={setRemarks}
            onAction={runAction}
          />
        </div>
      </div>
    </FlyoutPanel>
  )
}

export default OrderForm
