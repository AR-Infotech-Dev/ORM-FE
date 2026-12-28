import { X } from 'lucide-react'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import ModuleHistory from '@/components/ui/ModuleHistory'

const orderHistoryConfig = {
  title: 'Order History',
  api: {
    endpoint: '/orders/history/:id',
    method: 'GET',
    responsePath: 'data'
  },
  row: {
    idKey: 'id',
    dateKey: 'changed_at',
    titleKey: 'action',
    actorKey: 'changed_by_name',
    descriptionKey: 'field_name'
  },
  fields: []
}

function OrderHistory ({ isOpen, onClose, order }) {
  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={onClose}
      title={order?.order_no ? `Order History - ${order.order_no}` : 'Order History'}
      panelClassName='!w-[400px] max-w-full'
      closeButton={
        <button
          type='button'
          className='flyout-close'
          onClick={onClose}
          aria-label='Close order history'
        >
          <X size={18} />
        </button>
      }
    >
      <div className='h-full min-h-0 overflow-hidden bg-slate-50/70 p-2'>
        <ModuleHistory
          config={orderHistoryConfig}
          recordId={order?.order_id}
          enabled={isOpen}
          className='h-full min-h-0 rounded-md border border-slate-200'
        />
      </div>
    </FlyoutPanel>
  )
}

export default OrderHistory
