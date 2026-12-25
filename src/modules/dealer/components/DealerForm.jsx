import { useModuleMenu } from '@shared/useModuleMenu'
import { X } from 'lucide-react'
import FlyoutPanel from '@components/ui/FlyoutPanel'
import ActionButton from '@components/ui/ActionButton'
import Spinner from '@components/ui/Spinner'
import DynamicModuleForm from '@components/ui/DynamicModuleForm'
import { DealersModuleSchema } from '../data/module.schema'
import { useDealerForm } from '../hooks/useDealerForm'
import { useAuth } from '@/auth/components/AuthProvider'
import ModuleHistory from '@/components/ui/ModuleHistory'

function DealerForm ({ isOpen, onClose, selectedDealer, onAfterSave, menu_id }) {
  const { formLabel } = useModuleMenu()
  const {
    loading,
    fetchingDealer,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave,
    handleTallySync,
    handleAuthorizeDealer
  } = useDealerForm({ isOpen, onClose, selectedDealer, onAfterSave })
  const { loggedInUser } = useAuth()
  if (!isOpen) {
    return null
  }
  const dealerHistoryConfig = {
    title: 'Dealer History',
    api: {
      endpoint: '/dealers/history/:id',
      method: 'GET',
      responsePath: 'data'
    },
    row: {
      idKey: 'id',
      dateKey: 'changed_at',
      titleKey: 'action',
      actorKey: 'changed_by_name',
      descriptionKey: 'field_name'
    },
    fields: [
      {
        label: 'Credit Limit',
        fromKey: 'old_credit_limit',
        toKey: 'new_credit_limit',
        format: 'currency'
      },
      {
        label: 'Approval Status',
        fromKey: 'old_approval_status',
        toKey: 'new_approval_status'
      }
    ]
  }

  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={handleClose}
      title={(selectedDealer ? 'Edit ' : 'Create ') + (formLabel || 'Dealer')}
      subtitle={
        <>
          <span
            className={`rounded-md px-2 py-1 text-semibold bg-${
              formData.synced_to_tally === 'y' ? 'green' : 'red'
            }-100 text-${
              formData.synced_to_tally === 'y' ? 'green' : 'red'
            }-400`}
          >
            {formData.synced_to_tally === 'y'
              ? 'Tally synced'
              : 'Tally sync pending'}
          </span>
        </>
      }
      loading={fetchingDealer}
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
            disabled={loading || fetchingDealer}
            variant='flyoutSecondary'
            onClick={handleClose}
          >
            Cancel
          </ActionButton>
          {selectedDealer &&
            ['admin', 'super_admin', 'sales_manager'].includes(
              loggedInUser?.role_slug
            ) &&
            formData.approval_status === 'pending' && (
              <>
                <ActionButton
                  className={
                    loading
                      ? 'bg-purple-200 cursor-not-allowed'
                      : 'bg-green-600! text-white!'
                  }
                  disabled={loading || fetchingDealer}
                  onClick={() => handleAuthorizeDealer('approved')}
                >
                  {loading || fetchingDealer ? <Spinner /> : null} Approve
                </ActionButton>
                <ActionButton
                  className={
                    loading
                      ? 'bg-purple-200 cursor-not-allowed'
                      : 'bg-red-600! text-white!'
                  }
                  disabled={loading || fetchingDealer}
                  onClick={() => handleAuthorizeDealer('rejected')}
                >
                  {loading || fetchingDealer ? <Spinner /> : null} Reject
                </ActionButton>
              </>
            )}
          {formData.approval_status !== 'pending' && (
            <>
              <ActionButton
                className={loading ? 'bg-purple-200 cursor-not-allowed' : ''}
                disabled={loading || fetchingDealer}
                variant='flyoutPrimary'
                onClick={handleSave}
              >
                {loading || fetchingDealer ? <Spinner /> : null} Save
              </ActionButton>
              {formData.synced_to_tally === 'n' && (
                <ActionButton
                  disabled={loading || fetchingDealer}
                  variant='flyoutPrimary'
                  onClick={handleTallySync}
                  className='bg-orange-100! text-orange-400! border-none!'
                >
                  {loading || fetchingDealer ? <Spinner /> : null} Sync to tally
                </ActionButton>
              )}
            </>
          )}
        </div>
      }
      panelClassName='!w-[740px]'
    >
      <div className='flyout-form-shell !h-full !min-h-0 overflow-hidden'>
        <div className='ws-main-container !h-full !min-h-0 !p-0 bg-white'>
          <div className='grid h-full min-h-0 w-full grid-cols-1 gap-1.5 overflow-hidden p-0 lg:grid-cols-[minmax(0,1fr)_240px]'>
            <div className='min-h-0 overflow-y-auto px-4! py-3! scrollbar-thin'>
              <DynamicModuleForm
                sections={DealersModuleSchema.form.sections}
                values={formData}
                onChange={handleChange}
                errors={errors}
                menuId={menu_id}
              />
            </div>
            <ModuleHistory
              config={dealerHistoryConfig}
              recordId={selectedDealer?.dealer_id}
              className='h-full min-h-0'
            />
          </div>
        </div>
      </div>
    </FlyoutPanel>
  )
}

export default DealerForm
