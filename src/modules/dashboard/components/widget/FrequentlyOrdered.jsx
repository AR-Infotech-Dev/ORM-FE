import { Link } from 'react-router-dom'
import { useCart } from '@modules/cart/hooks/useCart'
import { stockLimit } from '@modules/cart/utils/cart.utils'
import { ShoppingCart } from 'lucide-react'
import { StockFlag } from '@modules/products/components/StockFlag'
import ProductImage from '@components/ui/ProductImage'

function ProductRow ({ products, newArrivals = false }) {
  const { canUseCart, handleAddToCart } = useCart()
  return (
    <>
      <section className='flex h-[170px] p-0.5 min-h-0 max-h-[320px] flex-col rounded-sm border border-slate-100 bg-white shadow-sm'>
        <div className='flex items-center justify-between px-3 py-2'>
          <div className='flex items-center gap-3'>
            <h2 className='text-[13px] font-semibold text-slate-900'>
              {newArrivals ? 'New Arrivals' : 'Frequently Ordered'}
            </h2>
          </div>
          <Link to='/catalogue'
            className='inline-flex items-center gap-1.5 text-[10px]! font-medium text-blue-600 transition-colors hover:text-blue-700'
          >
            View All
          </Link>
        </div>
        {products.length == 0 ? (
          <div className='flex justify-center items-center'>
            <img
              className='h-30 w-35'
              src={import.meta.env.BASE_URL + 'svg/no_data.svg'}
              alt=''
            />
          </div>
        ) : (
          <div className='flex-1 min-h-0 flex gap-2.5 px-3 pb-2.5'>
            {products.map(product => (
              <div
                key={product.product_id}
                className='flex flex-col flex-1 min-w-0 min-h-0 rounded-md border border-slate-200 bg-white overflow-hidden'
              >

                <div className='shrink-0'>
                  <ProductImage product={product} size='h-18 w-full'>
                    {newArrivals && (
                      <span className='absolute right-1 top-1 rounded bg-blue-600 px-1.5 py-0.5 text-[9px] font-semibold text-white'>NEW</span>
                    )}
                    <StockFlag isOutOfStock={stockLimit(product) <= 0} />
                  </ProductImage>
                </div>

                <div className='p-2 flex-1 flex flex-col justify-between'>
                  <div>
                    <h3
                      className='font-semibold text-slate-800 max-w-full text-[8px] line-clamp-1'
                      title={product.product_name}
                    >
                      {product.product_name || 'Unnamed Product'}
                    </h3>
                  </div>

                  <div className='mt-auto pt-1 flex items-center justify-between gap-1'>
                    <div>
                      {product.sale_price ? (
                        <span className='font-bold text-[12px] text-slate-900'>
                          {' '}
                          ₹{product.sale_price}{' '}
                        </span>
                      ) : (
                        <span className='text-[12px] text-slate-400'>
                          {' '}
                          Price N/A{' '}
                        </span>
                      )}
                      {product.mrp && (
                        <span className='text-[8px] text-slate-400 line-through'>
                          {' '}
                          ₹{product.mrp}{' '}
                        </span>
                      )}
                    </div>
                    {canUseCart && (
                      <button
                        type='button'
                        className='rounded bg-blue-50 p-1 text-blue-600 hover:bg-blue-100 disabled:opacity-40'
                        disabled={stockLimit(product) <= 0 || !(Number(product.sale_price) > 0)}
                        aria-label={`Add ${product.product_name} to cart`}
                        title='Add to cart'
                        onClick={() => handleAddToCart(product)}
                      >
                        <ShoppingCart size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )
}

export default ProductRow
