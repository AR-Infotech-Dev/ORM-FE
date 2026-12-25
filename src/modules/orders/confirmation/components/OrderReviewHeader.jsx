import React from 'react'
import {
  Building2,
  Check,
  CircleDollarSign,
  Clock3,
  FileText,
  MapPin,
  Package,
  PauseCircle,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  X
} from 'lucide-react'
import {
  formatCurrency,
  formatNumber
} from '@modules/orders/shared/utils/currency.utils'
import { buildOrderSummary } from '@modules/orders/shared/utils/order.utils'
import { formatDate } from './ConfirmationUI'
import ProductImage from '@/components/ui/ProductImage'
import { StockFlag } from '@/modules/products/components/StockFlag'

const Field = ({ label, value }) => (
  <div className='grid grid-cols-[78px_minmax(0,1fr)] gap-1.5 py-0.5 text-[10px]'>
    <span className='flex justify-between text-slate-600'>
      <span>{label}</span>
      <span>:</span>
    </span>
    <span className='font-medium text-slate-700' title={value || '-'}>
      {value || '-'}
    </span>
  </div>
)
const accentStyles = {
  blue: 'border-blue-100 bg-blue-50 text-blue-600',
  violet: 'border-violet-100 bg-violet-50 text-violet-600',
  cyan: 'border-cyan-100 bg-cyan-50 text-cyan-600',
  emerald: 'border-emerald-100 bg-emerald-50 text-emerald-600',
  indigo: 'border-indigo-100 bg-indigo-50 text-indigo-600',
  orange: 'border-orange-100 bg-orange-50 text-orange-600',
  sky: 'border-sky-100 bg-sky-50 text-sky-600',
  purple: 'border-purple-100 bg-purple-50 text-purple-600'
}

const Card = ({
  icon: Icon,
  title,
  children,
  className = '',
  accent = 'orange'
}) => (
  <section
    className={`overflow-hidden rounded border border-slate-100 bg-white shadow-xs ${className}`}
  >
    <div className='flex items-center gap-1.5 border-b border-slate-100 px-2 py-1.5'>
      <span
        className={`flex h-4 w-4 items-center justify-center rounded border ${
          accentStyles[accent] || accentStyles.orange
        }`}
      >
        <Icon size={10} />
      </span>
      <h3 className='text-[10px] font-bold text-slate-800'>{title}</h3>
    </div>
    <div className='px-2 py-1.5'>{children}</div>
  </section>
)

function OrderReviewHeader ({
  order = {},
  items = [],
  remarks = '',
  actionLoading = false,
  onRemarksChange,
  onAction
}) {
  const computed = buildOrderSummary(items, order)
  const subtotal = Number(order?.subtotal ?? computed.subtotal ?? 0)
  const taxAmount = Number(order?.tax_amount ?? computed.gstAmount ?? 0)
  const total = Number(order?.total_amount ?? computed.grandTotal ?? 0)
  const status = String(order?.order_status || 'pending approval').replace(
    /_/g,
    ' '
  )
  const statusStyles = {
    waiting: {
      label: 'Approval pending',
      className: 'bg-amber-50 text-amber-700 ring-amber-100'
    },
    hold: {
      label: 'On hold',
      className: 'bg-orange-50 text-orange-700 ring-orange-100'
    },
    confirmed: {
      label: 'Approved',
      className: 'bg-emerald-50 text-emerald-700 ring-emerald-100'
    },
    rejected: {
      label: 'Rejected',
      className: 'bg-red-50 text-red-700 ring-red-100'
    },
    draft: {
      label: 'Draft',
      className: 'bg-slate-50 text-slate-600 ring-slate-200'
    }
  }
  const normalizedStatus = String(
    order?.order_status || 'waiting'
  ).toLowerCase()
  const statusBadge = statusStyles[normalizedStatus] || {
    label: status,
    className: 'bg-slate-50 text-slate-600 ring-slate-200'
  }
  const dealerAddress =
    order?.billing_address || order?.dealer_address || order?.address
  const credits = order?.credit || null

  return (
    <div className='mx-auto flex h-full min-h-0 w-full flex-col gap-1 bg-slate-50 px-2 py-1.5'>
      <div className='grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-y-auto scrollbar-none lg:grid-cols-[220px_minmax(0,1fr)_220px]'>
        <aside className='space-y-1.5 lg:sticky lg:top-0 lg:self-start'>
          <div className='mb-1 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-slate-100 bg-white px-2.5 py-2 shadow-xs'>
            <div className='flex min-w-0 items-center gap-2'>
              <div className='min-w-0'>
                <div className=''>
                  <h2 className='truncate text-[12px] font-bold text-slate-800'>
                    #{order?.order_no || '-'}
                  </h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ring-1 ${statusBadge.className}`}
                  >
                    {statusBadge.label}
                  </span>
                </div>
                <p className='text-[10px] text-slate-600 mt-2'>
                  Created on{' '}
                  {formatDate(order?.created_date || order?.order_date)} by{' '}
                  {order?.created_by_name || '-'} ({order?.roleName || ''}){' '}
                </p>
              </div>
            </div>
            <div className='text-right w-full'>
              <p className='text-[8px] font-semibold uppercase tracking-wide text-slate-400'>
                Total Amount
              </p>
              <p className='text-[14px] font-bold text-slate-800'>
                {formatCurrency(total)}
              </p>
            </div>
          </div>
          <Card icon={Building2} title={`Customer Details`} accent='blue'>
            <Field label='Customer Type' value='Dealer' />
            <Field
              label='Customer Name'
              value={order?.dealer_name || order?.dealer_id}
            />
            <Field
              label='GST No.'
              value={order?.dealer_gstin || order?.gstin}
            />
            <Field
              label='Contact Person'
              value={order?.dealer_contact_person}
            />
            <Field label='Phone' value={order?.dealer_mobile} />
            <Field label='Email' value={order?.dealer_email} />
            <Field label='Address' value={dealerAddress} />
          </Card>
          <Card icon={FileText} title='Order Information' accent='violet'>
            <Field
              label='Order Type'
              value={order?.order_type || 'Sales Order'}
            />
            <Field
              label='Salesman'
              value={
                order?.sales_person_name ||
                order?.sales_person ||
                order?.created_by_name
              }
            />
            <Field
              label='Payment Terms'
              value={order?.payment_terms || order?.payment_term}
            />
            <Field
              label='Delivery Date'
              value={formatDate(order?.expected_delivery_date)}
            />
            <Field
              label='Shipping Address'
              value={order?.delivery_address || dealerAddress}
            />
            <Field label='Priority' value={order?.priority} />
            <Field label='Remarks' value={order?.remarks} />
          </Card>
        </aside>
        <main className='min-w-0 px-0.5'>
          <Card
            icon={Package}
            title={`Products (${items.length} Items)`}
            accent='cyan'
          >
            <div className='w-full overflow-hidden h-[auto] min-h-[320px]'>
              <div className='grid w-full grid-cols-[26px_minmax(0,1fr)_42px_54px_34px_66px] border-y border-slate-100 bg-slate-50 text-[8px] font-bold uppercase tracking-wide text-slate-400'>
                <div className='px-1 py-1.5'>#</div>
                <div className='px-1 py-1.5'>
                  <div className='flex justify-between'>
                    <span>Product</span>
                    <span>Stock Available</span>
                  </div>
                </div>
                <div className='px-1 py-1.5 text-right'>Qty</div>
                <div className='px-1 py-1.5 text-right'>Rate</div>
                <div className='px-1 py-1.5 text-right'>GST</div>
                <div className='px-1 py-1.5 text-right'>Total</div>
              </div>
              <div className='divide-y divide-slate-100'>
                {items.map((item, index) => (
                  <div
                    key={item.item_id || index}
                    className={`grid w-full grid-cols-[26px_minmax(0,1fr)_42px_54px_34px_66px] items-center text-[9px] text-slate-600 py-1`}
                  >
                    <div className='px-1 py-1.5'>{index + 1}</div>
                    <div className='flex min-w-0 items-center justify-between gap-2 text-left'>
                      <div className='flex min-w-0 items-center gap-2 text-left'>
                        <ProductImage product={item} size={36} />
                        <div className='min-w-0 break-words'>
                          <div className='font-semibold text-slate-800'>
                            {item.product}
                          </div>
                          {item.item_code && (
                            <div className='mt-0.5 text-[10px] text-slate-500'>
                              {item.item_code}
                            </div>
                          )}
                        </div>
                      </div>
                      <p
                        className={`rounded-md px-2 py-0.5
                          ${
                            item.available_stock > 0
                              ? 'bg-green-50'
                              : 'bg-red-50!'
                          }
                          ${
                            item.available_stock > 0
                              ? 'text-green-600'
                              : 'tex-red-600!'
                          }
                        `}
                      >
                        {item.available_stock} {item.unit}
                      </p>
                    </div>
                    <div className='px-1 py-1.5 text-right'>
                      {formatNumber(item.qty)}
                    </div>
                    <div className='px-1 py-1.5 text-right'>
                      {formatNumber(item.unitRate)}
                    </div>
                    <div className='px-1 py-1.5 text-right'>
                      {Number(item.gst || 0)}%
                    </div>
                    <div className='px-1 py-1.5 text-right font-semibold text-slate-700'>
                      {formatNumber(item.amount)}
                    </div>
                  </div>
                ))}
                {!items.length && (
                  <div className='px-2 py-4 text-center text-[9px] text-slate-400'>
                    No product items found.
                  </div>
                )}
              </div>
            </div>
            <div className='ml-auto  mt-1.5 w-full bg-slate-50 w-full px-1 space-y-0.5 border-t border-slate-100 pt-1.5 text-[9px]'>
              <div className='ml-auto w-full max-w-[220px] space-y-0.5'>
                <div className='flex justify-between text-slate-500'>
                  <span>Sub Total</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className='flex justify-between text-slate-500'>
                  <span>GST</span>
                  <span>{formatCurrency(taxAmount)}</span>
                </div>
                <div className='flex justify-between rounded bg-orange-50 py-1 font-bold text-orange-600'>
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
            </div>
          </Card>
          <div className='grid grid-cols-2 gap-2 mt-2'>
            <Card
              icon={ShieldCheck}
              title='Approval Checklist'
              accent='emerald'
            >
              <ul className='space-y-1 text-[9px] leading-3.5 text-slate-500'>
                <li className='flex items-start gap-1.5'>
                  <Check
                    size={11}
                    className='mt-0.5 shrink-0 text-emerald-600'
                  />
                  Customer and address details are correct
                </li>
                <li className='flex items-start gap-1.5'>
                  <Check
                    size={11}
                    className='mt-0.5 shrink-0 text-emerald-600'
                  />
                  Items, quantity and price are reviewed
                </li>
                <li className='flex items-start gap-1.5'>
                  <Check
                    size={11}
                    className='mt-0.5 shrink-0 text-emerald-600'
                  />
                  Payment and delivery terms are checked
                </li>
              </ul>
            </Card>
            <Card icon={MapPin} title='Delivery Details' accent='indigo'>
              <Field
                label='Billing'
                value={order?.billing_address || dealerAddress}
              />
              <Field
                label='Delivery'
                value={order?.delivery_address || dealerAddress}
              />
              <Field
                label='Expected'
                value={formatDate(order?.expected_delivery_date)}
              />
            </Card>
          </div>
        </main>
        <aside className='space-y-1.5 lg:sticky lg:top-0 lg:self-start'>
          <Card icon={CircleDollarSign} title='Quick Info' accent='sky'>
            <Field label='Amount' value={formatCurrency(total)} />
            <Field
              label='Customer'
              value={order?.dealer_name || order?.dealer_id}
            />
            <Field label='Order Date' value={formatDate(order?.order_date)} />
            <Field
              label='Delivery'
              value={formatDate(order?.expected_delivery_date)}
            />
            <Field label='Status' value={status} />
          </Card>
          <Card
            icon={ShieldCheck}
            title='Review before approval'
            accent='danger'
            className='border border-orange-200! bg-orange-50!'
          >
            <Field
              label='Credit limit'
              value={formatCurrency(credits?.credit_limit) || 0}
            />
            <Field
              label='Outstanding'
              value={formatCurrency(credits?.credit_limit || 0)}
            />
            <Field
              label='Open orders'
              value={formatNumber(credits?.open_orders || 0)}
            />
            <Field
              label='Order total'
              value={formatCurrency(credits?.order_total || 0)}
            />
            <Field
              label='Credit exceeded'
              value={credits?.exceeds_credit ? 'YES' : 'NO'}
            />
          </Card>
          <Card icon={ShieldCheck} title='Order Approval' accent='orange'>
            <p className='mb-2 text-[9px] leading-3 text-slate-400'>
              Add a reason when holding, sending back or rejecting.
            </p>
            <div className='grid grid-cols-2 gap-1.5'>
              <button
                type='button'
                disabled={actionLoading}
                onClick={() => onAction?.('confirm')}
                className='flex h-7 items-center justify-center gap-1 rounded-sm bg-emerald-600 text-[9px]! font-bold text-white hover:bg-emerald-700 disabled:opacity-60'
              >
                <Check size={11} /> Approve
              </button>
              <button
                type='button'
                disabled={actionLoading}
                onClick={() => onAction?.('hold')}
                className='flex h-7 items-center justify-center gap-1 rounded-sm bg-amber-500 text-[9px]! font-bold text-white hover:bg-amber-600 disabled:opacity-60'
              >
                <PauseCircle size={11} /> Hold
              </button>
              <button
                type='button'
                disabled={actionLoading}
                onClick={() => onAction?.('send-back')}
                className='flex h-7 items-center justify-center gap-1 rounded-sm border border-orange-300 bg-white text-[9px]! font-bold text-orange-700 hover:bg-orange-50 disabled:opacity-60'
              >
                <RotateCcw size={11} /> Send Back
              </button>
              <button
                type='button'
                disabled={actionLoading}
                onClick={() => onAction?.('reject')}
                className='flex h-7 items-center justify-center gap-1 rounded-sm border border-red-300 bg-white text-[9px]! font-bold text-red-600 hover:bg-red-50 disabled:opacity-60'
              >
                <X size={11} /> Reject
              </button>
            </div>
            <label className='mt-2 block text-[9px] font-semibold text-slate-600'>
              Reason / Notes{' '}
              <span className='font-normal text-slate-400'>
                (required for Hold, Send Back and Reject)
              </span>
            </label>
            <textarea
              value={remarks}
              onChange={event => onRemarksChange?.(event.target.value)}
              rows={6}
              className='mt-1 w-full resize-none rounded-sm border border-slate-200 px-1.5 py-1 text-[9px]! text-slate-700 outline-none focus:border-orange-300'
              placeholder='Add notes...'
            />
          </Card>

          {/* <Card icon={Clock3} title='Order Timeline' accent='purple'>
            <div className='border-l border-slate-200 pl-2 text-[9px]'>
              <p className='font-semibold text-slate-600'>Order created</p>
              <p className='text-slate-400'>
                {formatDate(order?.created_date || order?.order_date)}
              </p>
              <p className='mt-2 font-semibold capitalize text-orange-600'>
                {statusBadge.label}
              </p>
              <p className='text-slate-400'>Current order status</p>
            </div>
          </Card> */}
        </aside>
      </div>
    </div>
  )
}

export default OrderReviewHeader
