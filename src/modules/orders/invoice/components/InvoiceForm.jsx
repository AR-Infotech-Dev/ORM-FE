import { useModuleMenu } from '@shared/useModuleMenu'
import { X } from 'lucide-react'
import ActionButton from '@components/ui/ActionButton'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import Spinner from '@components/ui/Spinner'
import Input from '@formInputs/Input'
import Select from '@formInputs/Select'
import TextArea from '@formInputs/TextArea'
import { useInvoiceForm } from '../hooks/useInvoiceForm'
import InvoiceItems from './InvoiceItems'
import InvoiceSummary from './InvoiceSummary'

const GST_TYPE_LABEL = {
  cgst_sgst: 'CGST + SGST (same state)',
  igst: 'IGST (different state)'
}
const emptySummary = {
  subtotal: 0,
  discount_amount: 0,
  cgst_amount: 0,
  sgst_amount: 0,
  igst_amount: 0,
  round_off: 0,
  grand_total: 0,
  outstanding_after: 0
}

function InvoiceForm ({ isOpen, onClose, selectedInvoice, onAfterSave }) {
  const { formLabel } = useModuleMenu()
  const {
    isView,
    fetching,
    saving,
    packedOrders,
    formData,
    doc,
    errors,
    handleClose,
    handleChange,
    handleCreate
  } = useInvoiceForm({ isOpen, onClose, onAfterSave, selectedInvoice })

  if (!isOpen) return null

  const orderOptions = packedOrders.map(o => ({
    value: o.order_id,
    label: `${o.order_no}${o.dealer_name ? ` - ${o.dealer_name}` : ''}`
  }))
  const ro = (name, label, value) => (
    <Input
      field={{ name, label, type: 'text', readOnly: true }}
      value={value ?? ''}
      onChange={() => {}}
    />
  )

  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={handleClose}
      loading={fetching}
      title={
        isView
          ? `${formLabel || 'Invoice'} ${doc?.invoice_no || ''}`.trim()
          : 'Create ' + (formLabel || 'Invoice')
      }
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
      footer={
        !isView ? (
          <div className='flex w-full items-center justify-end gap-2 px-4 py-1'>
            <ActionButton
              type='button'
              variant='flyoutSecondary'
              disabled={saving}
              onClick={handleClose}
            >
              Cancel
            </ActionButton>
            <ActionButton
              type='button'
              variant='flyoutPrimary'
              disabled={saving || fetching || !doc}
              onClick={handleCreate}
            >
              {saving ? <Spinner size='sm' /> : 'Create Invoice'}
            </ActionButton>
          </div>
        ) : null
      }
    >
      <div className='flyout-form-shell h-full min-h-0 overflow-hidden bg-slate-50/70'>
        <div className='ws-main-container h-full min-h-0 overflow-hidden !p-0 bg-blue-50'>
          <div className='grid h-full min-h-0 grid-cols-1 gap-1.5 overflow-hidden p-1.5 lg:grid-cols-[280px_minmax(0,1fr)]'>
            <section className='min-h-0 space-y-3 overflow-y-auto bg-white p-3 rounded-md shadow-xs [scrollbar-width:thin]'>
              <h2 className='mb-1.5 text-sm font-bold text-[#373B41FF]'>
                Invoice Details
              </h2>

              {doc?.syncStatus && (
                <div className='space-y-1 rounded-md bg-slate-50 p-2 text-xs break-words'>
                  <div className='font-semibold capitalize'>
                    Tally sync - {doc.syncStatus}
                  </div>
                  {doc.voucherNo && <div>Voucher No. {doc.voucherNo}</div>}
                  {doc.requestId && (
                    <div className='text-slate-500'>
                      Request ID {doc.requestId}
                    </div>
                  )}
                  {doc.syncError && (
                    <div className='text-red-600'>{doc.syncError}</div>
                  )}
                </div>
              )}
              <Select
                field={{
                  name: 'order_id',
                  label: 'Packed Order',
                  required: true,
                  disabled: isView,
                  readOnly: isView,
                  options: isView
                    ? [{ value: formData.order_id, label: doc?.order_no || '' }]
                    : orderOptions,
                  placeholder: 'Select packed order'
                }}
                value={formData.order_id}
                onChange={handleChange}
                error={errors.order_id}
              />
              {ro('dealer_name', 'Dealer', doc?.dealer_name)}
              {ro('dealer_gstin', 'Dealer GSTIN', doc?.dealer_gstin)}
              <Input
                field={{
                  name: 'invoice_date',
                  label: 'Invoice Date',
                  type: 'date',
                  required: true,
                  readOnly: isView
                }}
                value={formData.invoice_date}
                onChange={handleChange}
                error={errors.invoice_date}
              />
              {ro('payment_terms', 'Payment Term', doc?.payment_terms)}
              {ro('due_date', 'Due Date', doc?.due_date)}
              {ro(
                'gst_type',
                'GST Type',
                doc ? GST_TYPE_LABEL[doc.gst_type] : ''
              )}
              <TextArea
                field={{
                  name: 'billing_address',
                  label: 'Billing Address',
                  rows: 3,
                  readOnly: true
                }}
                value={doc?.billing_address || ''}
                onChange={() => {}}
              />
              <TextArea
                field={{
                  name: 'remarks',
                  label: 'Remark',
                  rows: 3,
                  readOnly: isView,
                  placeholder: 'Add a remark for this invoice...'
                }}
                value={formData.remarks}
                onChange={handleChange}
              />
            </section>

            <div className='grid min-h-0 min-w-0 grid-rows-[minmax(0,1fr)_auto] gap-1.5 overflow-hidden rounded-sm'>
              <div className='min-h-0 overflow-hidden rounded-md shadow-xs'>
                <InvoiceItems items={doc?.items || []} />
              </div>
              <section className='shrink-0 bg-white rounded-md shadow-md'>
                <InvoiceSummary
                  invoiceNo={doc?.invoice_no}
                  orderNo={doc?.order_no}
                  items={doc?.items || []}
                  gstType={doc?.gst_type}
                  summary={doc?.summary || emptySummary}
                />
              </section>
            </div>
          </div>
        </div>
      </div>
    </FlyoutPanel>
  )
}

export default InvoiceForm
