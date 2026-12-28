import { useState } from 'react'
import { Disc } from 'lucide-react'
import { API_SERVER_URL } from '@/api/config'
import { getImagePath } from '@modules/products/utils/products.utils'
import { stockLimit } from '@modules/cart/utils/cart.utils'

const themes = [
  'bg-blue-100 text-blue-300',
  'bg-sky-100 text-sky-300',
  'bg-indigo-100 text-indigo-300',
  'bg-emerald-100 text-emerald-300',
  'bg-amber-100 text-amber-300',
  'bg-pink-100 text-pink-300',
  'bg-orange-100 text-orange-300',
  'bg-cyan-100 text-cyan-300'
]

export default function ProductImage ({ product, size = 40, children }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const image = product?.product_images
  const path = image?.startsWith('/images/')
    ? image
    : getImagePath(product?.company_id, image)
  const src = path && API_SERVER_URL + path
  const showImage = src && src !== failedSrc
  const theme = stockLimit(product || {}) <= 0
    ? 'bg-slate-100 text-slate-400'
    : themes[Number(product?.product_id) % themes.length || 0]

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden ${
        typeof size === 'string' ? size : 'rounded'
      } ${showImage ? 'bg-white' : theme}`}
      style={typeof size === 'number' ? { width: size, height: size } : undefined}
    >
      {showImage ? (
        <img
          src={src}
          alt={product.product_name || 'Product'}
          className='h-full w-full object-contain'
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <Disc className='h-1/2 w-1/2' strokeWidth={3} aria-hidden />
      )}
      {children}
    </div>
  )
}
