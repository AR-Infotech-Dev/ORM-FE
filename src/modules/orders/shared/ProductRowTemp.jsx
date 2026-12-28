import { formatNumber } from './utils/currency.utils'
import ProductImage from '@components/ui/ProductImage'

function ProductRowTemp ({ item, isSelected, onClick, style }) {
  return (
    <div
      className={`cursor-pointer ${
        isSelected ? 'bg-blue-50 border border-blue-100' : ''
      } flex items-center py-2 shadow-sm mx-0.5`}
      onClick={onClick}
      style={style}
    >
      <div className='p-2'>
        <ProductImage product={item.original} size={45} />
      </div>
      <div className='flex flex-col min-w-0 flex-1 gap-0.5 justify-center px-2 py-2'>
        <span className='text-[10px]! font-medium text-slate-700 text-wrap break-words'>
          {item.label}
        </span>
        <span className='text-[10px]! capitalize font-medium text-slate-500 text-wrap break-words'>
          {' '}
          item code : {item.original.item_code || 'not available'}
        </span>
        <p className='flex justify-between'>
          <span
            className={`flex items-center gap-[3px] text-[10px] ${
              item.original.available_stock > 0
                ? 'text-green-600'
                : 'text-red-600'
            }`}
          >
            <span
              className={`h-1 w-1 rounded-full ${
                item.original.available_stock > 0
                  ? 'bg-green-500'
                  : 'bg-red-500'
              }`}
            />
            {item.original.available_stock > 0 ? 'In Stock' : 'Out of Stock'}
          </span>
          <span
            className={`flex items-center gap-1.5 text-[10px] ${
              item.original.available_stock > 0
                ? 'text-green-600'
                : 'text-red-600'
            }`}
          >
            {formatNumber(item.original.available_stock)}{' '}
            {item.original.unit || ''}
          </span>
        </p>
      </div>
    </div>
  )
}

export default ProductRowTemp
