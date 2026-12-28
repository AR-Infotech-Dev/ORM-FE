import { useNavigate } from 'react-router-dom'
import { ArrowRight, Minus, Plus, Trash2, X } from 'lucide-react'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import { getLineValue } from '@modules/orders/shared/utils/order.utils'
import ProductImage from '@components/ui/ProductImage'
import { useCart } from '../hooks/useCart'
import { stockLimit } from '../utils/cart.utils'

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0
}).format

function CartPanel () {
  const navigate = useNavigate()
  const {
    canUseCart,
    cartCount,
    cartIsOpen,
    closeCart,
    cartItems,
    summary,
    handleUpdateQuantity,
    handleRemoveFromCart
  } = useCart()

  if (!canUseCart || !cartIsOpen) return null

  const checkout = () => {
    closeCart()
    navigate('/orders/booking', { state: { fromCart: true } })
  }

  return (
    <FlyoutPanel
      isOpen={cartIsOpen}
      title={
        <span className='flex items-center gap-2'>
          My Cart
          <span className='rounded-full bg-blue-600 px-1.5 text-xs leading-5 text-white'>
            {cartCount}
          </span>
        </span>
      }
      panelClassName='!w-[420px] max-w-full'
      onClose={closeCart}
      closeButton={
        <button
          type='button'
          className='flyout-close'
          aria-label='Close cart'
          onClick={closeCart}
        >
          <X size={16} />
        </button>
      }
      footer={
        <div className='w-full py-2 text-sm'>
          <p className='text-xs text-slate-500'>
            {cartCount} {cartCount === 1 ? 'item' : 'items'} ·{' '}
            {summary.totalQty} {summary.totalQty === 1 ? 'unit' : 'units'}
          </p>
          <div className='mb-3 mt-1 flex justify-between font-semibold text-slate-900'>
            <span>Total incl. GST</span>
            <span>{money(summary.grandTotal)}</span>
          </div>
          <button
            type='button'
            disabled={!cartCount}
            onClick={checkout}
            className='flex h-9 w-full items-center justify-center gap-2 rounded-md bg-blue-600 font-medium text-white hover:bg-blue-700 disabled:opacity-50'
          >
            Proceed to Checkout <ArrowRight size={16} />
          </button>
        </div>
      }
    >
      <div className='divide-y divide-slate-200 px-3 text-sm text-slate-800'>
        {!cartCount && (
          <p className='py-6 text-center text-slate-500'>Your cart is empty</p>
        )}
        {cartItems.map(item => {
          const limit = stockLimit(item)
          const update = qty => handleUpdateQuantity(item.product_id, qty)
          return (
            <div key={item.product_id} className='flex items-center gap-3 py-3'>
              <ProductImage product={item} size={56} />
              <div className='min-w-0 flex-1'>
                <div className='flex items-start justify-between gap-2'>
                  <div className='min-w-0'>
                    <p className='break-words font-semibold'>
                      {item.product_name}
                    </p>
                    <p className='text-xs text-slate-500'>
                      {item.item_code && item.item_code + ' · '}
                      {money(item.unitRate)} / {item.unit}
                    </p>
                  </div>
                  <button
                    type='button'
                    aria-label={'Remove ' + item.product_name}
                    className='p-1 text-slate-500 hover:text-red-600'
                    onClick={() => handleRemoveFromCart(item.product_id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <div className='mt-2 flex flex-wrap items-center gap-2'>
                  <div className='flex items-center rounded-md border border-slate-300 text-xs'>
                    <button
                      type='button'
                      aria-label='Decrease quantity'
                      className='p-1.5 text-slate-500'
                      onClick={() => update(item.qty - 1)}
                    >
                      <Minus size={14} />
                    </button>
                    <span className='min-w-6 text-center font-semibold'>
                      {item.qty}
                    </span>
                    <button
                      type='button'
                      aria-label='Increase quantity'
                      disabled={item.qty + 1 > limit}
                      className='p-1.5 text-blue-600 disabled:opacity-30'
                      onClick={() => update(item.qty + 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  {Number.isFinite(limit) && limit > 0 && (
                    <span className='rounded bg-emerald-50 px-1.5 py-0.5 text-xs text-emerald-700'>
                      In stock
                    </span>
                  )}
                  <span className='ml-auto font-semibold tabular-nums'>
                    {money(getLineValue(item))}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </FlyoutPanel>
  )
}

export default CartPanel
