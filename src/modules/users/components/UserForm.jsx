import { useModuleMenu } from '@shared/useModuleMenu';
import { X } from "lucide-react";
import DynamicModuleForm from "@components/ui/DynamicModuleForm";
import ActionButton from "@components/ui/ActionButton";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import Spinner from "@components/ui/Spinner";
import { useUserForm } from "../hooks/useUserForm";


function UserForm({ isOpen, onClose, selectedUser, onAfterSave, menu_id }) {
  const { formLabel } = useModuleMenu();
  if (!isOpen) {
    return null;
  }

  const {
    loading,
    fetchingUser,
    mapping,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave,
  } = useUserForm({ isOpen, onClose, selectedUser, onAfterSave });


  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={handleClose}
      title={(selectedUser ? 'Edit ' : 'Create ') + (formLabel || 'User')}
      panelClassName="!w-[640px] max-w-full"
      closeButton={
        <button className="flyout-close" onClick={handleClose} aria-label="Close panel">
          <X size={18} />
        </button>
      }
      footer={
        <ActionButton
          className={loading ? "bg-purple-200 cursor-not-allowed" : ""}
          disabled={loading || fetchingUser || mapping.loading || !!mapping.error}
          variant="flyoutPrimary"
          onClick={handleSave}
        >
          {loading || fetchingUser ? <Spinner /> : null} Save
        </ActionButton>
      }
    >
      <div className="flyout-form-shell px-4 py-3">
        <div className="ws-main-container">
          {mapping.error && <p role="alert" className="mb-2 text-sm text-red-600">
            {mapping.error} <button className="underline" onClick={mapping.refresh}>Retry</button>
          </p>}
          {fetchingUser ? (
            <div className="p-5 text-center">
              <Spinner />
            </div>
          ) : (
            <DynamicModuleForm
              sections={mapping.sections}
              values={formData}
              onChange={handleChange}
              errors={errors}
              menuId={menu_id}
            />
          )}
        </div>
      </div>
    </FlyoutPanel>
  );
}

export default UserForm;
