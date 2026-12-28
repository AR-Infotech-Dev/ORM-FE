import { ShoppingCart } from 'lucide-react'
import { useCart } from '../hooks/useCart'

function CartButton () {
  const { canUseCart, cartCount, openCart } = useCart()

  if (!canUseCart) return null

  return (
    <>
      <button
        type='button'
        onClick={openCart}
        aria-label={`My cart, ${cartCount} items`}
        className='relative rounded border border-blue-200 bg-blue-50 p-1.5 text-blue-600'
      >
        <ShoppingCart size={16} />
        {cartCount > 0 && (
          <span className='absolute -right-2 -top-2 rounded-full bg-blue-600 px-1 text-[10px] text-white'>
            {cartCount}
          </span>
        )}
      </button>
    </>
  )
}

export default CartButton
