import { useModuleMenu } from '@shared/useModuleMenu'
import { X } from 'lucide-react'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import ActionButton from '@components/ui/ActionButton'
import Spinner from '@components/ui/Spinner'
import DynamicModuleForm from '@components/ui/DynamicModuleForm'
import { productsModuleSchema } from '../data/module.schema'
import { useProductForm } from '../hooks/useProductForm'
import ModuleHistory from '@/components/ui/ModuleHistory'
import { productHistoryConfig } from '../utils/products.utils'
import StockSummary from './StockSummary'
function ProductForm ({
  isOpen,
  onClose,
  selectedProduct,
  onAfterSave,
  menu_id
}) {
  const { formLabel } = useModuleMenu()
  const {
    loading,
    fetchingProduct,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave
  } = useProductForm({ isOpen, onClose, selectedProduct, onAfterSave })

  if (!isOpen) {
    return null
  }

  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={handleClose}
      loading={fetchingProduct}
      title={(selectedProduct ? 'Edit ' : 'Create ') + (formLabel || 'Product')}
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
        <div className='flex w-full items-center justify-end gap-3'>
          <ActionButton
            disabled={loading || fetchingProduct}
            variant='flyoutSecondary'
            onClick={handleClose}
          >
            Cancel
          </ActionButton>
          <ActionButton
            className={loading ? 'bg-purple-200 cursor-not-allowed' : ''}
            disabled={loading || fetchingProduct}
            variant='flyoutPrimary'
            onClick={handleSave}
          >
            {loading || fetchingProduct ? <Spinner /> : null} Save
          </ActionButton>
        </div>
      }
      panelClassName='!w-[740px]'
    >
      <div className='flyout-form-shell !h-full !min-h-0 overflow-hidden'>
        <div className='ws-main-container !h-full !min-h-0 !p-0 bg-white'>
          <div className='grid h-full min-h-0 w-full grid-cols-1 gap-1.5 overflow-hidden p-0 lg:grid-cols-[minmax(0,1fr)_240px]'>
            <div className='min-h-0 overflow-y-auto px-4! py-3! scrollbar-thin'>
              <DynamicModuleForm
                sections={productsModuleSchema.form.sections}
                values={formData}
                onChange={handleChange}
                errors={errors}
                menuId={menu_id}
              />
            </div>
            <div>
              {formData.track_stock === 'yes' && (
                <StockSummary
                  total={formData.total_qty}
                  reserved={formData.reserved_qty}
                  available={formData.available_qty}
                  isReadOnly={true}
                  onAdjustStock={() => {
                    console.log('Adjust Stock Clicked')
                  }}
                />
              )}
              <ModuleHistory
                config={productHistoryConfig}
                recordId={selectedProduct?.product_id}
                className='h-full min-h-0'
              />
            </div>
          </div>
        </div>
      </div>
    </FlyoutPanel>
  )
}

export default ProductForm
