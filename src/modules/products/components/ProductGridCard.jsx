import { stockLimit } from '@modules/cart/utils/cart.utils'
import { ShoppingCart } from 'lucide-react'
import ProductImage from '@components/ui/ProductImage'
import { StockFlag } from './StockFlag'

function ProductGridCard ({
  row,
  onEdit,
  onDelete,
  onAddToCart,
  getCartItem,
  onUpdateQuantity,
  permissions,
  canAddToCart
}) {
  const isOutOfStock = stockLimit(row) <= 0
  const qty = getCartItem?.(row.product_id)?.qty || 0

  return (
    <div
      className='rounded-md border border-slate-200 bg-white flex flex-col h-full overflow-hidden'
      onClick={() => onEdit?.(row)}
    >
      <ProductImage product={row} size='h-32 w-full'>
        <StockFlag isOutOfStock={isOutOfStock} />
      </ProductImage>

      <div className='p-3 flex-1 flex flex-col justify-between'>
        <div>
          <h3
            className='font-semibold text-slate-800 max-w-full text-sm line-clamp-1'
            title={row.product_name}
          >
            {row.product_name || 'Unnamed Product'}
          </h3>

          <p className='text-xs text-slate-400 mt-1 h-4 truncate'>
            {row.item_code || ''}
          </p>

          <div className='my-1.5 w-full flex gap-2 min-h-[22px] items-center'>
            {row.product_type && (
              <span className='p-0.5 bg-slate-100 rounded-sm px-1.5 text-slate-700 text-[9px] font-medium'>
                {row.product_type}
              </span>
            )}
            {row.unit && (
              <span className='p-0.5 bg-slate-100 rounded-sm px-1.5 text-slate-700 text-[9px] font-medium'>
                {row.unit}
              </span>
            )}
          </div>
        </div>

        <div className='mt-auto pt-1 flex items-baseline justify-between gap-2 min-h-[24px]'>
          <div>
            {row.sale_price ? (
              <span className='font-bold text-[14px] text-slate-900'>
                ₹{row.sale_price}
              </span>
            ) : (
              <span className='text-xs text-slate-400'>Price N/A</span>
            )}
            {row.mrp && (
              <span className='text-xs text-slate-400 line-through'>
                ₹{row.mrp}
              </span>
            )}
          </div>
          {onAddToCart && qty > 0 ? (
            <div
              className='flex items-center rounded border border-blue-200 text-[8px]! text-blue-600'
              onClick={e => e.stopPropagation()}
            >
              <button
                type='button'
                aria-label='Decrease quantity'
                className='px-2 py-1'
                onClick={() => onUpdateQuantity(row.product_id, qty - 1)}
              >
                -
              </button>
              <span>{qty}</span>
              <button
                type='button'
                aria-label='Increase quantity'
                className='px-2 py-1 disabled:opacity-40'
                disabled={qty >= stockLimit(row)}
                onClick={() => onUpdateQuantity(row.product_id, qty + 1)}
              >
                +
              </button>
            </div>
          ) : (
            onAddToCart && (
              <button
                type='button'
                aria-label='Add to cart'
                disabled={isOutOfStock}
                onClick={e => {
                  e.stopPropagation()
                  onAddToCart(row)
                }}
                className={`p-1 rounded text-[11px]! font-medium transition flex items-center gap-1 ${
                  isOutOfStock
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-600 hover:text-white active:scale-95'
                }`}
              >
                <ShoppingCart size={12} />
              </button>
            )
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductGridCard
