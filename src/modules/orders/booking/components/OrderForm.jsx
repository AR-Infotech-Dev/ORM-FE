import { useModuleMenu } from '@shared/useModuleMenu'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import { retryTallyOrder } from '../../confirmation/data/confirmation.service'
import { X, History } from 'lucide-react'
import ActionButton from '@components/ui/ActionButton'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import Spinner from '@components/ui/Spinner'
import { useOrderBookingForm } from '../hooks/useBookingForm'
import { ordersModuleSchema } from '../data/module.schema'
import OrderSummary from './order-form/OrderSummary'
import OrderItems from './order-form/OrderItems'
import OrderHeaderForm from './order-form/OrderHeaderForm'
import { buildOrderSummary } from '@modules/orders/shared/utils/order.utils'
import { useAuth } from '@/auth/components/AuthProvider'

function OrderForm ({
  checkoutItems,
  isOpen,
  onClose,
  selectedOrder,
  onAfterSave,
  menu_id,
  viewHistory
}) {
  const { formLabel } = useModuleMenu()
  const { loggedInUser } = useAuth()
  const {
    loading,
    fetchingOrder,
    formData,
    initialOrderItems,
    errors,
    handleClose,
    handleChange,
    handleObjectSelect,
    handleSave
  } = useOrderBookingForm({
    checkoutItems,
    isOpen,
    onClose,
    selectedOrder,
    onAfterSave,
    loggedInUser
  })
  const [retrying, setRetrying] = useState(false)
  const retryTally = async () => {
    setRetrying(true)
    try {
      const result = await retryTallyOrder(selectedOrder.order_id)
      if (!result?.success)
        return toast.error(result?.message || 'Tally sync failed')
      toast.success(result.message)
      handleClose()
      onAfterSave?.()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setRetrying(false)
    }
  }
  const [orderItems, setOrderItems] = useState([])
  useEffect(() => {
    if (initialOrderItems?.length) {
      setOrderItems(initialOrderItems)
    } else {
      setOrderItems([])
    }
  }, [initialOrderItems])

  const orderSummary = useMemo(
    () => buildOrderSummary(orderItems, formData),
    [orderItems, formData]
  )

  const saveContext = { items: orderItems, summary: orderSummary }

  if (!isOpen) {
    return null
  }
  const isEdit = Boolean(selectedOrder?.order_id)
  const originalStatus = selectedOrder?.order_status
  const isReadOnly = isEdit && originalStatus !== 'draft'
  const showActions = !isEdit || originalStatus === 'draft'
  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={handleClose}
      loading={fetchingOrder}
      title={(selectedOrder ? 'Edit ' : 'Create ') + (formLabel || 'Order')}
      panelClassName='!w-[1080px] max-w-full'
      closeButton={
        <button
          className='flyout-close'
          onClick={handleClose}
          aria-label='Close panel'
        >
          <X size={18} />
        </button>
      }
      subtitle={
        selectedOrder?.order_id ? (
          <button
            type='button'
            onClick={() => viewHistory?.(selectedOrder)}
            className='flex items-center gap-1 rounded-sm border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50'
            title='Order History'
          >
            <History size={14} />
          </button>
        ) : null
      }
      footer={
        showActions ? (
          <div className='flex w-full items-center justify-end gap-2 px-4 py-1'>
            <ActionButton
              type='button'
              variant='flyoutSecondary'
              disabled={loading}
              onClick={() =>
                handleSave({ ...saveContext, statusOverride: 'draft' })
              }
            >
              {loading ? <Spinner size='sm' /> : 'Save Draft'}
            </ActionButton>
            <ActionButton
              type='button'
              variant='flyoutPrimary'
              disabled={loading}
              onClick={() =>
                handleSave({ ...saveContext, statusOverride: 'waiting' })
              }
            >
              {loading ? (
                <Spinner size='sm' />
              ) : selectedOrder ? (
                'Update Order'
              ) : (
                'Book Order'
              )}
            </ActionButton>
          </div>
        ) : !fetchingOrder && formData.tally_status === 'Pending' ? (
          <ActionButton
            variant='flyoutPrimary'
            disabled={retrying}
            onClick={retryTally}
          >
            {retrying ? 'Sending...' : 'Retry Tally Push'}
          </ActionButton>
        ) : null
      }
    >
      <div className='flyout-form-shell h-full min-h-0 overflow-hidden bg-slate-50/70'>
        <div className='ws-main-container h-full min-h-0 overflow-hidden !p-0 bg-blue-50'>
          <div className='grid h-full min-h-0 grid-cols-1 grid-rows-[auto_minmax(480px,1fr)] gap-1.5 overflow-auto p-1.5 lg:grid-rows-1 lg:grid-cols-[280px_minmax(0,1fr)]'>
            <section className='min-h-0 overflow-y-auto bg-white p-3 rounded-md shadow-xs [scrollbar-width:thin]'>
              <h2 className='mb-1.5 text-sm font-bold text-[#373B41FF]'>
                {' '}
                Order Details{' '}
              </h2>
              <OrderHeaderForm
                sections={ordersModuleSchema.form.sections}
                values={formData}
                onChange={handleChange}
                onObjectSelect={handleObjectSelect}
                errors={errors}
                menuId={menu_id}
                readOnly={isReadOnly}
              />
            </section>

            <div className='grid min-h-0 min-w-0 grid-rows-[minmax(0,1fr)_auto] gap-1.5 overflow-hidden rounded-sm'>
              <div className='min-h-0 overflow-hidden rounded-md shadow-xs'>
                <OrderItems
                  defaultItems={initialOrderItems}
                  onItemsChange={setOrderItems}
                  readOnly={isReadOnly}
                />
              </div>

              <section className='shrink-0 bg-white rounded-md shadow-md'>
                <OrderSummary {...orderSummary} />
              </section>
            </div>
          </div>
        </div>
      </div>
    </FlyoutPanel>
  )
}

export default OrderForm
