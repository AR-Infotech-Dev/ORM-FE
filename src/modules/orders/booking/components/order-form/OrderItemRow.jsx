import { Minus, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '@/auth/components/AuthProvider'
import SmartSelectInput from '@/components/form-inputs/smartSelectInput'
import { productSelectConfig } from '@modules/orders/shared/utils/orderProductSmartSelect.config'
import { formatCurrency } from '@modules/orders/shared/utils/currency.utils'
import { getOrderLineAmounts } from '@modules/orders/shared/utils/order.utils'
import ProductImage from '@/components/ui/ProductImage'

const inputClassName =
  'h-7 w-full min-w-0 rounded-md border border-slate-200 px-1 text-center focus:border-blue-500 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none'

function Quantity ({ value, onChange, name }) {
  const buttonClass =
    'grid h-full w-6 shrink-0 place-items-center text-blue-600 hover:bg-blue-50 disabled:text-slate-300'

  return (
    <div className='flex h-7 items-center overflow-hidden rounded-md border border-slate-200 focus-within:border-blue-500'>
      <button
        type='button'
        className={buttonClass}
        disabled={value <= 1}
        aria-label={'Decrease quantity for ' + name}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={12} />
      </button>
      <input
        type='number'
        min='0'
        step='any'
        aria-label={'Quantity for ' + name}
        value={value}
        onChange={event => onChange(event.target.value)}
        className='min-w-0 flex-1 text-center font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none'
      />
      <button
        type='button'
        className={buttonClass}
        aria-label={'Increase quantity for ' + name}
        onClick={() => onChange(Number(value) + 1)}
      >
        <Plus size={12} />
      </button>
    </div>
  )
}

function OrderItemRow ({
  index,
  item,
  handleFieldChange,
  handleProductSelect,
  handleDeleteRow,
  className,
  invoice = false,
  readOnly = false
}) {
  const { loggedInUser } = useAuth()
  const isDealer = loggedInUser?.role_slug === 'dealer'
  const lineTotal = invoice ? item.amount : getOrderLineAmounts(item).total
  const locked = isDealer || readOnly
  const name = item.product || 'row ' + (index + 1)

  const renderField = (field, label, value, display = value) =>
    locked ? (
      <span className='break-words'>{display}</span>
    ) : (
      <input
        aria-label={label + ' for ' + name}
        type={field === 'unit' ? 'text' : 'number'}
        min='0'
        step='any'
        value={value ?? ''}
        onChange={event =>
          handleFieldChange(item.id, field, event.target.value)
        }
        className={inputClassName}
      />
    )

  return (
    <div
      className={`items-start gap-2 px-2.5 py-2 text-center text-xs tabular-nums text-slate-600 hover:bg-blue-50/40 ${className}`}
    >
      <span className='text-xs font-semibold text-slate-500'>{index + 1}</span>
      {invoice || item.product_id ? (
        <div className='flex min-w-0 items-start gap-2 text-left'>
          <ProductImage product={item} size={36} />
          <div className='min-w-0 break-words'>
            <div className='font-semibold text-slate-800'>{item.product}</div>
            {item.item_code && (
              <div className='mt-0.5 text-[10px] text-slate-500'>
                {item.item_code}
              </div>
            )}
          </div>
        </div>
      ) : (
        <SmartSelectInput
          id={`product_id_${item.id || index}`}
          field={{ name: `product_${index}`, disabled: readOnly }}
          value={item.product_id || ''}
          config={
            item.selectedOption
              ? { ...productSelectConfig, selectedOption: item.selectedOption }
              : productSelectConfig
          }
          onSelect={productId =>
            handleFieldChange(item.id, 'product_id', productId)
          }
          onObjectSelect={option =>
            handleProductSelect?.(item.id, option?.original || option)
          }
        />
      )}
      <div className='text-right'>
        {renderField(
          'unitRate',
          'Rate',
          item.unitRate,
          formatCurrency(item.unitRate)
        )}
      </div>
      {readOnly ? (
        <span>{item.qty}</span>
      ) : (
        <Quantity
          name={name}
          value={item.qty ?? ''}
          onChange={value => handleFieldChange(item.id, 'qty', value)}
        />
      )}
      {renderField('unit', 'Unit', item.unit || item.product_unit)}
      {renderField('discount', 'Discount', item.discount)}
      {invoice && (
        <span className='break-words text-right'>
          {formatCurrency(item.taxable_amount)}
        </span>
      )}
      {renderField('gst', 'GST', item.gst)}
      <p className='break-words text-right text-xs font-semibold text-slate-700'>
        {formatCurrency(lineTotal)}
      </p>
      {!readOnly && (
        <div className='flex justify-center'>
          <button
            type='button'
            onClick={() => handleDeleteRow(item.id)}
            aria-label={`Delete row ${index + 1}`}
            className='flex h-7 w-7 items-center justify-center rounded-md text-red-400 transition hover:bg-red-50 hover:text-red-500'
          >
            <Trash2 size={13} strokeWidth={2} />
          </button>
        </div>
      )}
    </div>
  )
}

export default OrderItemRow
